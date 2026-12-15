import { Op } from 'sequelize'
import { Task, Project, User, TaskEvidence, TaskReview, TaskComment, TaskAttachment } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { getIO } from '../config/socket.js'
import {
  canManageProject,
  getUserManagedProjectIds,
  assertCanViewProject,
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
    if (where.projectId) {
      // Intersection of user-selected projects and managed projects
      where.projectId = {
        [Op.in]: where.projectId[Op.in].filter(id => managedProjectIds.includes(id))
      }
    } else {
      where.projectId = { [Op.in]: managedProjectIds }
    }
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

export const createTask = async (projectId, taskData, user) => {
  const project = await Project.findByPk(projectId)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Kiểm tra quyền: LEAD hoặc DEPUTY mới được tạo task
  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền tạo công việc', 'FORBIDDEN')
    }
  }

  const task = await Task.create({
    ...taskData,
    projectId
  })

  await logActivity(user.userId, 'CREATE', 'TASK', task.id, { title: task.title })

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
  const [evidences, attachments] = await Promise.all([withSignedUrls(data.evidences), withSignedUrls(data.attachments)])
  return { ...data, evidences, attachments }
}

export const updateTask = async (id, updateData, user) => {
  const task = await Task.findByPk(id, {
    include: [{ model: Project, as: 'project' }]
  })
  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')

  // Kiểm tra quyền: LEAD/DEPUTY của dự án mới được sửa task
  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(task.projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền chỉnh sửa công việc', 'FORBIDDEN')
    }
  }

  // Không cho đổi status/timestamps qua route này
  delete updateData.status
  delete updateData.submittedAt
  delete updateData.completedAt

  await task.update(updateData)

  await logActivity(user.userId, 'UPDATE', 'TASK', task.id, { title: task.title })

  return task
}

export const deleteTask = async (id, user) => {
  const task = await Task.findByPk(id)
  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')

  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(task.projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền xóa công việc', 'FORBIDDEN')
    }
  }

  const title = task.title
  await task.destroy()

  await logActivity(user.userId, 'DELETE', 'TASK', id, { title })

  return { success: true }
}

export const updateTaskStatus = async (id, newStatus, user) => {
  const task = await Task.findByPk(id, {
    include: [{ model: Project, as: 'project' }]
  })
  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')

  // Xác thực quyền: STAFF chỉ được đổi sang IN_PROGRESS và PENDING_REVIEW 
  if (user.role === 'STAFF') {
    if (task.assigneeId !== user.userId) {
      throw new AppError(403, 'Chỉ người được giao mới có thể tương tác với công việc này', 'FORBIDDEN')
    }
    
    if (newStatus !== 'IN_PROGRESS' && newStatus !== 'PENDING_REVIEW') {
      throw new AppError(403, 'Bạn không có quyền chuyển trạng thái công việc sang ' + newStatus, 'FORBIDDEN')
    }
  } else if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(task.projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền thực hiện thao tác này', 'FORBIDDEN')
    }
  }

  // Ràng buộc nghiệp vụ: Muốn chuyển thành PENDING_REVIEW thì bắt buộc phải có Bằng chứng
  if (newStatus === 'PENDING_REVIEW') {
    const evidenceCount = await TaskEvidence.count({ where: { taskId: id } })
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
  await task.update(updatePayload)
  
  await logActivity(user.userId, 'STATUS_CHANGE', 'TASK', task.id, {
    title: task.title,
    from: oldStatus,
    to: newStatus
  })
  
  try {
    getIO().to(`project:${task.projectId}`).emit('task:statusChanged', task)
  } catch (err) {
    console.error('[Socket] Không thể gửi sự kiện task:statusChanged', err)
  }

  return task
}
