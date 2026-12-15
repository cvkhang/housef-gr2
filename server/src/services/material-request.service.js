
import { Op, QueryTypes } from 'sequelize'
import { ActivityLog, BoqItem, Contract, MaterialRequest, User, sequelize } from '../models/index.js'
import { logActivity } from './activity.service.js'
import { removeFile, uploadFile, withSignedUrls } from './storage.service.js'
import AppError from '../utils/app-error.js'
import { MATERIAL_REQUEST_STATUS as STATUS } from '../utils/constants.js'
import { getMaterialPermissions } from '../utils/project-auth.js'

const ENTITY = 'MATERIAL_REQUEST'
const listFields = ['id', 'name', 'quantity', 'unit', 'neededOn', 'status']
const detailFields = [...listFields, 'specification', 'note', 'filePath', 'revision', 'createdAt']
const itemInclude = { model: BoqItem, as: 'item', attributes: ['id', 'name', 'groupName'] }
const requesterInclude = { model: User, as: 'requester', attributes: ['fullName'] }
const visibleRequests = (projectId, permissions, user) =>
  permissions.canViewFinance ? { projectId } : { projectId, requestedBy: user.userId }

const findSignedContract = (projectId) => Contract.findOne({ where: { projectId, status: 'SIGNED' }, attributes: ['id'] })

export const listRequests = async (projectId, { page = 1, limit = 20, status }, user) => {
  const permissions = await getMaterialPermissions(projectId, user)
  const where = visibleRequests(projectId, permissions, user)
  if (status) where.status = status
  const [contract, { rows, count }] = await Promise.all([
    findSignedContract(projectId),
    MaterialRequest.findAndCountAll({
      where,
      attributes: permissions.canViewFinance ? [...listFields, 'amount'] : listFields,
      include: [itemInclude],
      order: [[sequelize.literal("CASE WHEN \"MaterialRequest\".\"status\" = 'PENDING' THEN 0 ELSE 1 END"), 'ASC'], ['id', 'DESC']],
      offset: (page - 1) * limit, limit: Number(limit),
    }),
  ])
  return { requests: rows, permissions, signed: Boolean(contract), total: count, totalPages: Math.ceil(count / limit) }
}

export const listItems = async (projectId, { page = 1, limit = 20 }, user) => {
  const permissions = await getMaterialPermissions(projectId, user)
  const contract = await findSignedContract(projectId)
  if (!contract) return { items: [], total: 0, totalPages: 0 }

  const base = ['id', 'name', 'groupName', 'quantity', 'unit']
  const { rows, count } = await BoqItem.findAndCountAll({
    where: { contractId: contract.id, quantity: { [Op.gt]: 0 } },
    attributes: permissions.canViewFinance ? [...base, 'amount'] : base,
    order: [['sortOrder', 'ASC'], ['id', 'ASC']], offset: (page - 1) * limit, limit: Number(limit),
  })
  if (!permissions.canViewFinance || !rows.length) return { items: rows, total: count, totalPages: Math.ceil(count / limit) }

  const totals = await sequelize.query(
    `SELECT boq_item_id AS "itemId", SUM(amount)::text AS "actualCost"
     FROM material_requests
     WHERE project_id = :projectId AND boq_item_id IN (:itemIds) AND status = 'APPROVED' AND deleted_at IS NULL
     GROUP BY boq_item_id`,
    { type: QueryTypes.SELECT, replacements: { projectId, itemIds: rows.map(({ id }) => id) } },
  )
  const byItem = new Map(totals.map(({ itemId, actualCost }) => [itemId, actualCost]))
  return {
    items: rows.map((row) => ({ ...row.toJSON(), actualCost: byItem.get(row.id) ?? '0' })),
    total: count, totalPages: Math.ceil(count / limit),
  }
}

const notFound = () => new AppError(404, 'Không tìm thấy đề xuất vật tư', 'MATERIAL_NOT_FOUND')

export const getRequest = async (projectId, id, { page = 1, limit = 20 }, user) => {
  const permissions = await getMaterialPermissions(projectId, user)
  const request = await MaterialRequest.findOne({
    where: { id, ...visibleRequests(projectId, permissions, user) },
    attributes: permissions.canViewFinance ? [...detailFields, 'amount'] : detailFields,
    include: [itemInclude, requesterInclude],
  })
  if (!request) throw notFound()

  const [[record], { rows, count }] = await Promise.all([
    withSignedUrls([request.toJSON()]),
    ActivityLog.findAndCountAll({
      where: { entityType: ENTITY, entityId: id },
      attributes: ['id', 'action', 'createdAt', 'details'],
      include: [{ model: User, as: 'user', attributes: ['fullName'] }],
      order: [['createdAt', 'DESC'], ['id', 'DESC']], offset: (page - 1) * limit, limit: Number(limit),
    }),
  ])
  const history = rows.map(({ id: eventId, action, createdAt, details, user: actor }) => ({
    id: eventId, action, at: createdAt, actor: actor?.fullName,
    ...(action === 'REJECT' ? { note: details.note } : {}),
    ...(permissions.canViewFinance && action !== 'CREATE' ? {
      note: details.note, ...(action !== 'REJECT' ? { amount: details.amount, previousAmount: details.previousAmount } : {}),
    } : {}),
  }))
  return { request: record, permissions, history, historyTotal: count, historyPages: Math.ceil(count / limit) }
}

export const createRequest = async (projectId, fields, photo, user) => {
  const permissions = await getMaterialPermissions(projectId, user)
  if (!permissions.canRequest) throw new AppError(403, 'Chỉ thợ hoặc giám sát dự án được gửi đề xuất', 'FORBIDDEN')

  const contract = await findSignedContract(projectId)
  const item = contract && await BoqItem.findOne({
    where: { id: fields.boqItemId, contractId: contract.id, quantity: { [Op.gt]: 0 } }, attributes: ['id'],
  })
  if (!item) throw new AppError(422, 'Chọn hạng mục thi công thuộc hợp đồng đã ký của dự án', 'INVALID_MATERIAL_ITEM')

  const filePath = photo ? await uploadFile('projects/' + projectId + '/materials', photo) : null
  try {
    return await sequelize.transaction(async (transaction) => {
      const request = await MaterialRequest.create({ ...fields, projectId, requestedBy: user.userId, filePath }, { transaction })
      await logActivity(user.userId, 'CREATE', ENTITY, request.id, { projectId, name: request.name }, transaction)
      return { id: request.id }
    })
  } catch (error) {
    if (filePath) await removeFile(filePath).catch(() => {})
    throw error
  }
}

export const reviewRequest = async (projectId, id, action, { amount, note, revision }, user) => {
  const permissions = await getMaterialPermissions(projectId, user)
  if (!permissions.canReview) throw new AppError(403, 'Chỉ Trưởng/Phó dự án được xử lý đề xuất', 'FORBIDDEN')

  return sequelize.transaction(async (transaction) => {
    const record = await MaterialRequest.findOne({
      where: { id, projectId }, attributes: ['id', 'name', 'amount', 'status', 'revision'], transaction, lock: transaction.LOCK.UPDATE,
    })
    if (!record) throw notFound()
    const editing = action === 'UPDATE_COST'
    const expected = editing ? STATUS.APPROVED : STATUS.PENDING
    if (record.status !== expected || record.revision !== revision) {
      throw new AppError(409, 'Phiếu đã thay đổi. Tải lại phiếu trước khi tiếp tục', 'MATERIAL_CONFLICT')
    }
    const rejected = action === 'REJECT'
    const nextAmount = rejected ? null : String(amount)
    const previousAmount = record.amount
    if (editing && previousAmount === nextAmount) {
      throw new AppError(422, 'Nhập số tiền khác với chi phí hiện tại', 'MATERIAL_COST_UNCHANGED')
    }
    await record.update({ amount: nextAmount, status: rejected ? STATUS.REJECTED : STATUS.APPROVED, revision: revision + 1 }, { transaction })
    await logActivity(user.userId, action, ENTITY, id, {
      projectId, name: record.name, note, ...(rejected ? {} : { amount: nextAmount, previousAmount }),
    }, transaction)
    return { id: record.id, revision: record.revision }
  })
}
