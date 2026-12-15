import { Op } from 'sequelize'
import { Task, Project, User, TaskEvidence, TaskReview, TaskComment, TaskAttachment, WarrantyRequest, sequelize } from '../models/index.js'
import AppError from '../utils/app-error.js'
import {
  canManageProject,
  getUserManagedProjectIds,
  assertCanViewProject,
  assertWarrantyWorker,
  getWarrantyProject,
} from '../utils/project-auth.js'
import { logActivity } from './activity.service.js'
import { withSignedUrls } from './storage.service.js'

export const getAllTasks = async (user, { page = 1, limit = 50, status, priority, projectIds }) => {
  const offset = (page - 1) * limit
  const where = {}

  if (status) where.status = status
  if (priority) {
    where.priority = { [Op.in]: priority.split(',') }
  }
  if (projectIds) {
    const ids = projectIds.split(',').map(id => parseInt(id, 10));
    where.projectId = { [Op.in]: ids }
  }

  // Filter theo vai trò hệ thống
  if (user.role === 'STAFF') {
    // STAFF: chỉ thấy task được assign cho mình
    where.assigneeId = user.userId
  } else if (user.role === 'MANAGER') {
    // MANAGER: thấy task trong các dự án mà họ quản lý (LEAD hoặc DEPUTY)
    const managedProjectIds = await getUserManagedProjectIds(user.userId)
    where[Op.or] = [
      { projectId: { [Op.in]: managedProjectIds } },
      { warrantyRequestId: { [Op.ne]: null }, assigneeId: user.userId },
    ]
  }
  // ADMIN: thấy tất cả

  const { count, rows } = await Task.findAndCountAll({
    where,
    limit,
    offset,
    order: [['dueDate', 'ASC'], ['id', 'DESC']],
    include: [
      { model: Project, as: 'project', attributes: ['id', 'name'] },
      { model: User, as: 'assignee', attributes: ['id', 'fullName', 'avatarUrl', 'position'] }
    ]
  })

  return {
    tasks: rows,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / limit)
  }
}

export const getProjectTasks = async (projectId, user, { page = 1, limit = 10, status, assigneeId, priority }) => {
  const project = await Project.findByPk(projectId)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')
  await assertCanViewProject(projectId, user)

  const offset = (page - 1) * limit
  const where = { projectId }

  if (status) where.status = status
  if (assigneeId) where.assigneeId = assigneeId
  if (priority) where.priority = priority

  const { count, rows } = await Task.findAndCountAll({
    where,
    limit,
    offset,
    order: [['dueDate', 'ASC'], ['createdAt', 'DESC']],
    include: [
      { model: User, as: 'assignee', attributes: ['id', 'fullName', 'avatarUrl', 'position'] }
    ]
  })

  return {
    tasks: rows,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / limit)
  }
}

export const createTask = async (projectId, taskData, user, transaction) => {
  const project = await Project.findByPk(projectId, { transaction })
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Kiểm tra quyền: LEAD hoặc DEPUTY mới được tạo task
  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(projectId, user.userId, transaction)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền tạo công việc', 'FORBIDDEN')
    }
  }

  const task = await Task.create({
    ...taskData,
    projectId
  }, { transaction })

  await logActivity(user.userId, 'CREATE', 'TASK', task.id, { title: task.title }, transaction)

  return task
}

export const getTaskDetails = async (id, user) => {
  const task = await Task.findByPk(id, {
    include: [
      { model: Project, as: 'project', attributes: ['id', 'name'] },
      { model: User, as: 'assignee', attributes: ['id', 'fullName', 'email', 'avatarUrl', 'position'] },
      { 
        model: TaskEvidence, 
        as: 'evidences',
        include: [{ model: User, as: 'uploader', attributes: ['id', 'fullName'] }] 
      },
      { 
        model: TaskAttachment, 
        as: 'attachments',
        include: [{ model: User, as: 'uploader', attributes: ['id', 'fullName'] }] 
      },
      { 
        model: TaskReview, 
        as: 'reviews',
        include: [{ model: User, as: 'reviewer', attributes: ['id', 'fullName'] }] 
      },
      { 
        model: TaskComment, 
        as: 'comments',
        include: [{ model: User, as: 'author', attributes: ['id', 'fullName'] }] 
      }
    ]
  })

  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')
  await assertCanViewProject(task.projectId, user)

  // Tệp nằm trong bucket riêng tư: ký URL cho minh chứng và đính kèm, mỗi loại một lần gọi Storage.
  const data = task.toJSON()
  const [evidences, attachments, warranty] = await Promise.all([
    withSignedUrls(data.evidences), withSignedUrls(data.attachments), getWarrantyPhoto(task, user),
  ])
  return { ...data, evidences, attachments, ...(warranty ? { warranty } : {}) }
}

const getWarrantyPhoto = async (task, user) => {
  if (!task.warrantyRequestId) return null
  const canManage = user.role !== 'BOD' && await canManageProject(task.projectId, user.userId)
  if (!['ADMIN', 'BOD'].includes(user.role) && task.assigneeId !== user.userId && !canManage) {
    return null
  }
  const request = await WarrantyRequest.findByPk(task.warrantyRequestId, { attributes: ['id', 'filePath'] })
  if (!request) return null
  const [photo] = await withSignedUrls([request.toJSON()])
  return { ...photo, canManage }
}

export const updateTask = async (id, updateData, user) =>
  sequelize.transaction(async (transaction) => {
    const task = await Task.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')
    if (task.warrantyRequestId) {
      await getWarrantyProject(task.projectId, user, { manage: true, transaction })
      if (['DONE', 'CANCELLED'].includes(task.status)) throw new AppError(409, 'Công việc bảo hành đã kết thúc', 'WARRANTY_TASK_STATE')
      if ('assigneeId' in updateData) await assertWarrantyWorker(task.projectId, updateData.assigneeId, transaction)
      if ('dueDate' in updateData && !updateData.dueDate) throw new AppError(422, 'Công việc bảo hành cần hạn xử lý', 'WARRANTY_DUE_DATE')
    } else if (user.role !== 'ADMIN' && (user.role !== 'MANAGER' || !(await canManageProject(task.projectId, user.userId, transaction)))) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền chỉnh sửa công việc', 'FORBIDDEN')
    }

    // Trạng thái và thời điểm xử lý chỉ đổi qua luồng chuyển trạng thái.
    delete updateData.status
    delete updateData.submittedAt
    delete updateData.completedAt

    await task.update(updateData, { transaction })
    await logActivity(user.userId, 'UPDATE', 'TASK', task.id, { title: task.title }, transaction)
    return task
  })

export const deleteTask = async (id, user) => {
  const task = await Task.findByPk(id)
  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')

  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(task.projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền xóa công việc', 'FORBIDDEN')
    }
  }

  if (task.warrantyRequestId) {
    throw new AppError(409, 'Hủy công việc bảo hành để giữ lịch sử yêu cầu', 'WARRANTY_TASK_LINKED')
  }
  const title = task.title
  await task.destroy()

  await logActivity(user.userId, 'DELETE', 'TASK', id, { title })

  return { success: true }
}

const assertStatusPermission = async (task, newStatus, user, transaction) => {
  const workerAction = ['IN_PROGRESS', 'PENDING_REVIEW'].includes(newStatus)
  if (task.warrantyRequestId && task.assigneeId === user.userId && workerAction) {
    await assertWarrantyWorker(task.projectId, user.userId, transaction)
  } else if (task.warrantyRequestId) {
    await getWarrantyProject(task.projectId, user, { manage: true, transaction })
  } else if (user.role === 'STAFF') {
    if (task.assigneeId !== user.userId) {
      throw new AppError(403, 'Chỉ người được giao mới có thể tương tác với công việc này', 'FORBIDDEN')
    }
    
    if (!workerAction) {
      throw new AppError(403, 'Bạn không có quyền chuyển trạng thái công việc sang ' + newStatus, 'FORBIDDEN')
    }
  } else if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(task.projectId, user.userId, transaction)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền thực hiện thao tác này', 'FORBIDDEN')
    }
  }
}

const allowedWarrantyTransition = (from, to, review) => {
  if (['DONE', 'CANCELLED'].includes(from)) return false
  if (to === 'CANCELLED') return true
  if (review) return from === 'PENDING_REVIEW' && ['DONE', 'IN_PROGRESS'].includes(to)
  return (from === 'TODO' && to === 'IN_PROGRESS') || (from === 'IN_PROGRESS' && to === 'PENDING_REVIEW')
}

// Dùng chung với luồng duyệt để trạng thái công việc và nhật ký được ghi trong cùng giao dịch.
export const applyTaskStatus = async (task, newStatus, user, transaction, { review = false } = {}) => {
  if (task.warrantyRequestId && !allowedWarrantyTransition(task.status, newStatus, review)) {
    throw new AppError(409, 'Chuyển trạng thái công việc bảo hành qua đúng luồng xử lý và duyệt', 'WARRANTY_TASK_STATE')
  }
  if (newStatus === 'PENDING_REVIEW' || (task.warrantyRequestId && newStatus === 'DONE')) {
    const where = { taskId: task.id }
    if (task.warrantyRequestId) where.submissionRound = task.rejectionCount + 1
    const evidenceCount = await TaskEvidence.count({ where, transaction })
    if (evidenceCount === 0) {
      throw new AppError(400, 'Cần có ít nhất một bằng chứng hiện trường trước khi nộp duyệt', 'EVIDENCE_REQUIRED')
    }
  }

  const updatePayload = { status: newStatus }

  if (newStatus === 'PENDING_REVIEW' && !task.submittedAt) {
    updatePayload.submittedAt = new Date()
  } else if (newStatus === 'DONE') {
    updatePayload.completedAt = new Date()
  }

  const oldStatus = task.status
  await task.update(updatePayload, { transaction })
  
  await logActivity(user.userId, 'STATUS_CHANGE', 'TASK', task.id, {
    title: task.title,
    from: oldStatus,
    to: newStatus
  }, transaction)

  if (task.warrantyRequestId && ['CANCELLED', 'DONE'].includes(newStatus)) {
    await logActivity(user.userId, newStatus === 'DONE' ? 'RESOLVE' : 'RETURN_TO_QUEUE', 'WARRANTY_REQUEST',
      task.warrantyRequestId, { projectId: task.projectId, taskId: task.id }, transaction)
  }

  return task
}

export const updateTaskStatus = async (id, newStatus, user) =>
  sequelize.transaction(async (transaction) => {
    const task = await Task.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')
    await assertStatusPermission(task, newStatus, user, transaction)
    return applyTaskStatus(task, newStatus, user, transaction)
  })
