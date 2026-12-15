
import { Op } from 'sequelize'
import { Acceptance, ActivityLog, Contract, Project, Task, User, WarrantyRequest, sequelize } from '../models/index.js'
import { logActivity } from './activity.service.js'
import { removeFile, uploadFile, withSignedUrls } from './storage.service.js'
import { createTask } from './task.service.js'
import AppError from '../utils/app-error.js'
import { ACCEPTANCE_STATUS, TASK_STATUS, USER_ROLE, WARRANTY_STATUS } from '../utils/constants.js'
import { assertWarrantyWorker, getWarrantyProject } from '../utils/project-auth.js'

const ENTITY = 'WARRANTY_REQUEST'
const active = { status: { [Op.ne]: TASK_STATUS.CANCELLED } }
const summaryFields = ['id', 'title', 'location', 'createdAt', 'rejectedAt']
const taskProjection = { model: Task, as: 'activeTask', where: active, required: false, attributes: ['id', 'status', 'dueDate'] }

const viewWhere = (projectId, user) => user.role === USER_ROLE.CUSTOMER ? { projectId, requestedBy: user.userId } : { projectId }

const statusOf = (record) => {
  if (record.rejectedAt) return WARRANTY_STATUS.REJECTED
  if (record.activeTask?.status === TASK_STATUS.DONE) return WARRANTY_STATUS.RESOLVED
  return record.activeTask ? WARRANTY_STATUS.IN_PROGRESS : WARRANTY_STATUS.PENDING
}

const present = (record, user) => ({
  id: record.id, title: record.title, location: record.location, createdAt: record.createdAt,
  status: statusOf(record),
  ...(user.role !== USER_ROLE.CUSTOMER ? { task: record.activeTask ?? null } : { dueDate: record.activeTask?.dueDate ?? null }),
})

const confirmedAcceptances = (projectId) => ({
  where: { status: ACCEPTANCE_STATUS.CONFIRMED },
  include: [{ model: Contract, as: 'contract', attributes: [], where: { projectId, status: 'SIGNED' } }],
})

export const listHandoverOptions = async (projectId, { page = 1, limit = 20 }, user) => {
  await getWarrantyProject(projectId, user, { manage: true })
  const { rows, count } = await Acceptance.findAndCountAll({
    ...confirmedAcceptances(projectId), attributes: ['id', 'title', 'confirmedAt'],
    order: [['confirmedAt', 'DESC'], ['id', 'DESC']], limit: Number(limit), offset: (page - 1) * limit,
  })
  return { acceptances: rows, total: count, totalPages: Math.ceil(count / limit) }
}

export const openWarranty = async (projectId, acceptanceId, user) => {
  await getWarrantyProject(projectId, user, { manage: true })
  return sequelize.transaction(async (transaction) => {
    const project = await Project.findByPk(projectId, { attributes: ['id', 'warrantyAcceptanceId'], transaction, lock: transaction.LOCK.UPDATE })
    if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')
    if (project.warrantyAcceptanceId) throw new AppError(409, 'Dự án đã mở bảo hành', 'WARRANTY_ALREADY_OPEN')
    const accepted = confirmedAcceptances(projectId)
    const record = await Acceptance.findOne({
      ...accepted, where: { ...accepted.where, id: acceptanceId }, attributes: ['id', 'title', 'confirmedAt'], transaction,
    })
    if (!record) throw new AppError(422, 'Chọn phiếu nghiệm thu đã xác nhận của dự án', 'INVALID_WARRANTY_HANDOVER')
    await project.update({ warrantyAcceptanceId: record.id }, { transaction })
    await logActivity(user.userId, 'OPEN_WARRANTY', 'WARRANTY_HANDOVER', projectId, { projectId, acceptanceId }, transaction)
    return record
  })
}

export const listRequests = async (projectId, { page = 1, limit = 20 }, user) => {
  const { project, canManage } = await getWarrantyProject(projectId, user)
  const [handover, { rows, count }] = await Promise.all([
    project.warrantyAcceptanceId && Acceptance.findByPk(project.warrantyAcceptanceId, { attributes: ['id', 'title', 'confirmedAt'] }),
    WarrantyRequest.findAndCountAll({
      where: viewWhere(projectId, user), attributes: summaryFields, include: [taskProjection],
      order: [[sequelize.literal('CASE WHEN "WarrantyRequest"."rejected_at" IS NULL AND "activeTask"."id" IS NULL THEN 0 ELSE 1 END'), 'ASC'],
        ['id', 'DESC']],
      limit: Number(limit), offset: (page - 1) * limit,
    }),
  ])
  return { canManage, handover: handover || null, requests: rows.map((row) => present(row, user)), total: count, totalPages: Math.ceil(count / limit) }
}

const notFound = () => new AppError(404, 'Không tìm thấy yêu cầu bảo hành', 'WARRANTY_NOT_FOUND')

export const getRequest = async (projectId, id, { page = 1, limit = 20 }, user) => {
  const { canManage } = await getWarrantyProject(projectId, user)
  const isCustomer = user.role === USER_ROLE.CUSTOMER
  const record = await WarrantyRequest.findOne({
    where: { id, ...viewWhere(projectId, user) }, attributes: [...summaryFields, 'description', 'filePath'],
    include: [taskProjection],
  })
  if (!record) throw notFound()

  const [[photo], { rows, count }] = await Promise.all([
    withSignedUrls([{ filePath: record.filePath }]),
    ActivityLog.findAndCountAll({
      where: { entityType: ENTITY, entityId: id }, attributes: ['id', 'action', 'createdAt', 'details'],
      include: isCustomer ? [] : [{ model: User, as: 'user', attributes: ['fullName'] }],
      order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: Number(limit), offset: (page - 1) * limit,
    }),
  ])
  return {
    request: { ...present(record, user), description: record.description, fileUrl: photo.fileUrl },
    canManage,
    history: rows.map(({ id: eventId, action, createdAt, details, user: actor }) => ({
      id: eventId, action, at: createdAt, actor: actor?.fullName ?? (action === 'CREATE' ? 'Bạn' : 'HouseF'),
      ...(action === 'REJECT' ? { note: details.note } : {}),
    })),
    historyTotal: count, historyPages: Math.ceil(count / limit),
  }
}

export const createRequest = async (projectId, fields, file, user) => {
  if (user.role !== USER_ROLE.CUSTOMER) {
    throw new AppError(403, 'Chỉ khách hàng được gửi yêu cầu bảo hành', 'FORBIDDEN')
  }
  const { project } = await getWarrantyProject(projectId, user)
  if (!project.warrantyAcceptanceId) throw new AppError(409, 'Dự án chưa mở bảo hành sau bàn giao', 'WARRANTY_NOT_OPEN')
  if (!file) throw new AppError(400, 'Thêm ảnh để HouseF kiểm tra sự cố', 'WARRANTY_PHOTO_REQUIRED')

  const filePath = await uploadFile('projects/' + projectId + '/warranty', file)
  try {
    return await sequelize.transaction(async (transaction) => {
      const record = await WarrantyRequest.create({ ...fields, projectId, requestedBy: user.userId, filePath }, { transaction })
      await logActivity(user.userId, 'CREATE', ENTITY, record.id, { projectId, title: record.title }, transaction)
      return { id: record.id }
    })
  } catch (error) {
    await removeFile(filePath).catch(() => {})
    throw error
  }
}

const pendingRequest = async (projectId, id, transaction) => {
  const record = await WarrantyRequest.findOne({ where: { id, projectId }, transaction, lock: transaction.LOCK.UPDATE })
  if (!record) throw notFound()
  if (record.rejectedAt || await Task.findOne({ where: { ...active, warrantyRequestId: id }, attributes: ['id'], transaction })) {
    throw new AppError(409, 'Chỉ xử lý yêu cầu đang chờ tiếp nhận', 'WARRANTY_STATE')
  }
  return record
}

export const assignRequest = async (projectId, id, { assigneeId, dueDate }, user) => {
  await getWarrantyProject(projectId, user, { manage: true })
  await assertWarrantyWorker(projectId, assigneeId)
  return sequelize.transaction(async (transaction) => {
    const record = await pendingRequest(projectId, id, transaction)
    const task = await createTask(projectId, {
      warrantyRequestId: record.id, assigneeId, dueDate, department: 'CONSTRUCTION',
      title: 'Bảo hành · ' + record.title, description: record.location + '\n\n' + record.description,
    }, user, transaction)
    await logActivity(user.userId, 'ASSIGN', ENTITY, id, { projectId, taskId: task.id, title: record.title }, transaction)
    return { id, taskId: task.id }
  })
}

export const rejectRequest = async (projectId, id, { note }, user) => {
  await getWarrantyProject(projectId, user, { manage: true })
  return sequelize.transaction(async (transaction) => {
    const record = await pendingRequest(projectId, id, transaction)
    await record.update({ rejectedAt: new Date() }, { transaction })
    await logActivity(user.userId, 'REJECT', ENTITY, id, { projectId, note, title: record.title }, transaction)
    return { id }
  })
}
