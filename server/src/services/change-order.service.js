import { sequelize, ActivityLog, BoqItem, ChangeOrder, ChangeOrderItem, Contract, Notification, User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import {
  assertCanViewProject, assertCanManageFinance, assertCustomerOwnsProject, canViewFinance, getProjectManagerIds,
} from '../utils/project-auth.js'
import { logActivity } from './activity.service.js'
import { signPaths, uploadFile } from './storage.service.js'

const ITEM_MONEY_FIELDS = ['unitPrice', 'amount']
// Ảnh bằng chứng thường là ảnh tin nhắn có giá tiền, tên, số điện thoại của khách: chỉ người xem được tiền mới thấy.
const ORDER_MONEY_FIELDS = ['totalAmount', 'decisionEvidenceUrl']
const ITEM_ATTRIBUTES = ['id', 'boqItemId', 'groupName', 'name', 'unit', 'quantity', 'unitPrice', 'amount', 'sortOrder']
const LIST_ATTRIBUTES = ['id', 'code', 'title', 'status', 'totalAmount', 'submittedAt', 'decidedAt', 'decisionVia', 'createdAt']

const omit = (obj, fields) => Object.fromEntries(Object.entries(obj).filter(([key]) => !fields.includes(key)))

const notFound = () => new AppError(404, 'Không tìm thấy phiếu phát sinh', 'CHANGE_ORDER_NOT_FOUND')
const wrongStatus = (message) => new AppError(409, message, 'CHANGE_ORDER_INVALID_STATUS')

// Mã phiếu theo thứ tự trong hợp đồng: PS-01, PS-02…
const codeFor = (seq) => `PS-${String(seq).padStart(2, '0')}`

const findContract = async (contractId, options = {}) => {
  const contract = await Contract.findByPk(contractId, options)
  if (!contract) throw new AppError(404, 'Không tìm thấy hợp đồng', 'CONTRACT_NOT_FOUND')
  return contract
}

// Lấy phiếu kèm projectId của hợp đồng để kiểm tra quyền theo dự án.
const findOrder = async (id, options = {}) => {
  const order = await ChangeOrder.findByPk(id, {
    ...options,
    include: [{ model: Contract, as: 'contract', attributes: ['id', 'projectId', 'status', 'code', 'currentValue'] }],
  })
  if (!order) throw notFound()
  return order
}

// Dòng phát sinh chỉ được trỏ tới hạng mục của chính hợp đồng này.
const assertBoqItemsBelong = async (contractId, items, transaction) => {
  const ids = [...new Set(items.map((i) => i.boqItemId).filter(Boolean))]
  if (ids.length === 0) return
  const count = await BoqItem.count({ where: { id: ids, contractId }, transaction })
  if (count !== ids.length) {
    throw new AppError(400, 'Dòng phát sinh trỏ tới hạng mục không thuộc hợp đồng này', 'BOQ_ITEM_NOT_IN_CONTRACT')
  }
}

// Thay toàn bộ dòng của phiếu rồi tính lại tổng phiếu bằng SQL.
const replaceItems = async (order, items, transaction) => {
  await assertBoqItemsBelong(order.contractId, items, transaction)
  // Phiếu nháp được thay cả bảng dòng mỗi lần lưu; lịch sử sửa phiếu nằm ở activity_logs.
  await ChangeOrderItem.destroy({ where: { changeOrderId: order.id }, force: true, transaction })
  await ChangeOrderItem.bulkCreate(
    items.map((item, index) => ({
      changeOrderId: order.id,
      boqItemId: item.boqItemId ?? null,
      groupName: item.groupName ?? null,
      name: item.name,
      unit: item.unit,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      sortOrder: index + 1,
    })),
    { transaction, fields: ['changeOrderId', 'boqItemId', 'groupName', 'name', 'unit', 'quantity', 'unitPrice', 'sortOrder'] },
  )
  await sequelize.query(
    `UPDATE change_orders
     SET total_amount = (SELECT COALESCE(SUM(amount), 0) FROM change_order_items
                         WHERE change_order_id = :id AND deleted_at IS NULL)
     WHERE id = :id`,
    { replacements: { id: order.id }, transaction },
  )
}

// Lịch sử duyệt của phiếu, mới nhất ở trên (DESIGN.md mục 6.7).
const loadHistory = (orderId) =>
  ActivityLog.findAll({
    where: { entityType: 'CHANGE_ORDER', entityId: orderId },
    attributes: ['id', 'action', 'details', 'createdAt'],
    include: [{ model: User, as: 'user', attributes: ['id', 'fullName'] }],
    order: [['createdAt', 'DESC'], ['id', 'DESC']],
  })

const loadOrderView = async (id, user) => {
  const order = await findOrder(id)
  await assertCanViewProject(order.contract.projectId, user)

  const [items, history, showMoney] = await Promise.all([
    ChangeOrderItem.findAll({
      where: { changeOrderId: order.id },
      attributes: ITEM_ATTRIBUTES,
      order: [['sortOrder', 'ASC'], ['id', 'ASC']],
    }),
    loadHistory(order.id),
    canViewFinance(order.contract.projectId, user),
  ])

  const { decisionEvidencePath, ...orderData } = order.toJSON()
  const signed = showMoney ? await signPaths([decisionEvidencePath]) : new Map()
  const data = {
    ...orderData,
    decisionEvidenceUrl: signed.get(decisionEvidencePath) ?? null,
    contract: { id: order.contract.id, code: order.contract.code },
    items: items.map((i) => i.toJSON()),
    history: history.map((h) => h.toJSON()),
  }
  if (showMoney) return data
  // Lịch sử có số tiền trong details nên cũng không gửi cho người không xem được tiền.
  return {
    ...omit(data, ORDER_MONEY_FIELDS),
    items: data.items.map((i) => omit(i, ITEM_MONEY_FIELDS)),
    history: data.history.map((h) => omit(h, ['details'])),
  }
}

export const getChangeOrder = (id, user) => loadOrderView(id, user)

export const listChangeOrders = async (contractId, { page = 1, limit = 20 }, user) => {
  const contract = await findContract(contractId, { attributes: ['id', 'projectId'] })
  await assertCanViewProject(contract.projectId, user)

  const [{ count, rows }, showMoney] = await Promise.all([
    ChangeOrder.findAndCountAll({
      where: { contractId: contract.id },
      attributes: LIST_ATTRIBUTES,
      order: [['seq', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    }),
    canViewFinance(contract.projectId, user),
  ])

  return {
    changeOrders: rows.map((r) => (showMoney ? r.toJSON() : omit(r.toJSON(), ORDER_MONEY_FIELDS))),
    total: count,
    page,
    totalPages: Math.ceil(count / limit),
  }
}

export const createChangeOrder = async (contractId, { items, ...data }, user) => {
  const order = await sequelize.transaction(async (transaction) => {
    // Khoá dòng hợp đồng để hai người lập phiếu cùng lúc không bị trùng số PS.
    const contract = await findContract(contractId, { transaction, lock: transaction.LOCK.UPDATE })
    await assertCanManageFinance(contract.projectId, user)
    if (contract.status !== 'SIGNED') {
      throw new AppError(409, 'Hợp đồng chưa ký: sửa thẳng dự toán, chưa cần phiếu phát sinh', 'CONTRACT_NOT_SIGNED')
    }

    const seq = ((await ChangeOrder.max('seq', { where: { contractId: contract.id }, paranoid: false, transaction })) ?? 0) + 1
    const created = await ChangeOrder.create(
      { ...data, contractId: contract.id, seq, code: codeFor(seq), createdBy: user.userId },
      { transaction },
    )
    await replaceItems(created, items, transaction)
    return created
  })

  await logActivity(user.userId, 'CREATE', 'CHANGE_ORDER', order.id, { code: order.code, contractId: order.contractId })
  return loadOrderView(order.id, user)
}

// Chạy một thao tác trên phiếu trong transaction, khoá dòng phiếu, kiểm tra quyền và trạng thái.
// authorize mặc định: người quản lý tiền của dự án (Admin, Trưởng/Phó).
const withOrder = (id, user, allowedStatuses, statusMessage, work, authorize = (contract) => assertCanManageFinance(contract.projectId, user)) =>
  sequelize.transaction(async (transaction) => {
    const order = await ChangeOrder.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!order) throw notFound()
    const contract = await Contract.findByPk(order.contractId, { transaction, lock: transaction.LOCK.UPDATE })
    await authorize(contract, order)
    if (!allowedStatuses.includes(order.status)) throw wrongStatus(statusMessage)
    return work(order, contract, transaction)
  })

export const updateChangeOrder = async (id, { items, ...data }, user) => {
  const order = await withOrder(id, user, ['DRAFT'], 'Chỉ sửa được phiếu nháp', async (draft, _, transaction) => {
    await draft.update(data, { transaction })
    if (items) await replaceItems(draft, items, transaction)
    return draft
  })
  await logActivity(user.userId, 'UPDATE', 'CHANGE_ORDER', order.id, { code: order.code })
  return loadOrderView(order.id, user)
}

export const submitChangeOrder = async (id, user) => {
  const order = await withOrder(id, user, ['DRAFT'], 'Phiếu đã được gửi trước đó', async (draft, _, transaction) => {
    if (!(await ChangeOrderItem.count({ where: { changeOrderId: draft.id }, transaction }))) {
      throw new AppError(400, 'Phiếu cần ít nhất một dòng phát sinh', 'CHANGE_ORDER_EMPTY')
    }
    return draft.update({ status: 'PENDING_CUSTOMER', submittedAt: new Date(), submittedBy: user.userId }, { transaction })
  })
  await logActivity(user.userId, 'SUBMIT', 'CHANGE_ORDER', order.id, { code: order.code, totalAmount: order.totalAmount })
  return loadOrderView(order.id, user)
}

export const cancelChangeOrder = async (id, { note }, user) => {
  const order = await withOrder(id, user, ['DRAFT', 'PENDING_CUSTOMER'], 'Phiếu đã có quyết định của khách, không huỷ được', (draft, _, transaction) =>
    draft.update({ status: 'CANCELLED' }, { transaction }),
  )
  await logActivity(user.userId, 'CANCEL', 'CHANGE_ORDER', order.id, { code: order.code, note: note ?? null })
  return loadOrderView(order.id, user)
}

// Quản lý ghi nhận thay khách (quyết định 14/12): bắt buộc ghi chú khách đồng ý/từ chối bằng cách nào,
// có thể đính kèm ảnh chụp tin nhắn hoặc bản scan. Tải file lên trước transaction để không giữ khoá lâu.
const uploadEvidence = async (id, file) => (file ? uploadFile(`change-orders/${id}`, file) : null)

// Duyệt phiếu: thêm dòng phát sinh vào dự toán và cộng giá trị hợp đồng. Dùng chung cho
// quản lý ghi nhận thay khách và khách tự duyệt trên cổng.
const applyApproval = async (pending, contract, decision, transaction) => {
  await pending.update({ status: 'APPROVED', decidedAt: new Date(), ...decision }, { transaction })

  // Thêm các dòng phát sinh vào dự toán, đánh dấu thuộc phiếu này qua change_order_id; dự toán gốc giữ nguyên.
  await sequelize.query(
    `INSERT INTO boq_items (contract_id, change_order_id, group_name, name, unit, quantity, unit_price, sort_order)
     SELECT :contractId, coi.change_order_id, coi.group_name, coi.name, coi.unit, coi.quantity, coi.unit_price,
            (SELECT COALESCE(MAX(sort_order), 0) FROM boq_items WHERE contract_id = :contractId) + coi.sort_order
     FROM change_order_items coi
     WHERE coi.change_order_id = :orderId AND coi.deleted_at IS NULL`,
    { replacements: { contractId: contract.id, orderId: pending.id }, transaction },
  )

  // Cộng tổng phiếu vào giá trị hiện tại bằng SQL, lấy lại cả giá trị cũ và mới để ghi lưu vết.
  const [rows] = await sequelize.query(
    `UPDATE contracts SET current_value = current_value + :total
     WHERE id = :contractId
     RETURNING (current_value - :total)::text AS "from", current_value::text AS "to"`,
    { replacements: { total: pending.totalAmount, contractId: contract.id }, transaction },
  )
  return { order: pending, ...rows[0] }
}

const logApproval = (userId, order, { via, note, evidencePath = null, from, to }) =>
  Promise.all([
    logActivity(userId, 'APPROVE', 'CHANGE_ORDER', order.id, {
      code: order.code, via, note, evidencePath, totalAmount: order.totalAmount,
    }),
    logActivity(userId, 'VALUE_CHANGE', 'CONTRACT', order.contractId, {
      changeOrderId: order.id, code: order.code, from, to,
    }),
  ])

export const approveChangeOrder = async (id, { note }, file, user) => {
  // Kiểm tra quyền trước khi tải file, để người không có quyền không đẩy được file lên Storage.
  const existing = await findOrder(id)
  await assertCanManageFinance(existing.contract.projectId, user)
  const evidencePath = await uploadEvidence(id, file)

  const { order, from, to } = await withOrder(id, user, ['PENDING_CUSTOMER'], 'Chỉ duyệt được phiếu đang chờ khách duyệt', (pending, contract, transaction) =>
    applyApproval(pending, contract, { decidedBy: user.userId, decisionVia: 'ON_BEHALF', decisionNote: note, decisionEvidencePath: evidencePath }, transaction),
  )
  await logApproval(user.userId, order, { via: 'ON_BEHALF', note, evidencePath, from, to })
  return loadOrderView(order.id, user)
}

export const rejectChangeOrder = async (id, { note }, file, user) => {
  // Kiểm tra quyền trước khi tải file, để người không có quyền không đẩy được file lên Storage.
  const existing = await findOrder(id)
  await assertCanManageFinance(existing.contract.projectId, user)
  const evidencePath = await uploadEvidence(id, file)

  const order = await withOrder(id, user, ['PENDING_CUSTOMER'], 'Chỉ từ chối được phiếu đang chờ khách duyệt', (pending, _, transaction) =>
    pending.update(
      { status: 'REJECTED', decidedAt: new Date(), decidedBy: user.userId, decisionVia: 'ON_BEHALF', decisionNote: note, decisionEvidencePath: evidencePath },
      { transaction },
    ),
  )
  await logActivity(user.userId, 'REJECT', 'CHANGE_ORDER', order.id, { code: order.code, via: 'ON_BEHALF', note, evidencePath })
  return loadOrderView(order.id, user)
}

// ---------------------------------------------------------------------------
// Khách tự duyệt hoặc từ chối trên cổng khách hàng (decision_via = CUSTOMER)
// ---------------------------------------------------------------------------

// Khách chỉ thấy phiếu đã gửi cho mình; phiếu nháp và phiếu huỷ là việc nội bộ.
export const CUSTOMER_VISIBLE_STATUSES = ['PENDING_CUSTOMER', 'APPROVED', 'REJECTED']

const notifyManagers = async (projectId, order, approved) => {
  const managerIds = await getProjectManagerIds(projectId)
  if (managerIds.length === 0) return
  await Notification.bulkCreate(managerIds.map((userId) => ({
    userId,
    type: 'CHANGE_ORDER_DECIDED',
    title: `Khách đã ${approved ? 'duyệt' : 'từ chối'} phiếu ${order.code}`,
    message: order.title,
    referenceType: 'PROJECT',
    referenceId: projectId,
  })))
}

export const decideAsCustomer = async (id, approved, { note }, user) => {
  const authorize = async (contract, order) => {
    await assertCustomerOwnsProject(contract.projectId, user)
    if (!CUSTOMER_VISIBLE_STATUSES.includes(order.status)) throw notFound()
  }
  const decision = { decidedBy: user.userId, decisionVia: 'CUSTOMER', decisionNote: note ?? null }

  const result = await withOrder(id, user, ['PENDING_CUSTOMER'], 'Phiếu này đã có quyết định trước đó', async (pending, contract, transaction) => {
    if (approved) return { ...(await applyApproval(pending, contract, decision, transaction)), projectId: contract.projectId }
    await pending.update({ status: 'REJECTED', decidedAt: new Date(), ...decision }, { transaction })
    return { order: pending, projectId: contract.projectId }
  }, authorize)

  const { order, projectId } = result
  await Promise.all([
    approved
      ? logApproval(user.userId, order, { via: 'CUSTOMER', note: note ?? null, from: result.from, to: result.to })
      : logActivity(user.userId, 'REJECT', 'CHANGE_ORDER', order.id, { code: order.code, via: 'CUSTOMER', note }),
    notifyManagers(projectId, order, approved),
  ])
  return order
}
