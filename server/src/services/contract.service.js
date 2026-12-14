import { Op } from 'sequelize'
import { sequelize, Contract, BoqItem, ChangeOrder, Customer, Project, User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import {
  assertCanViewProject, assertCanManageFinance, canViewFinance, getUserManagedProjectIds, isProjectLead,
} from '../utils/project-auth.js'
import { logActivity } from './activity.service.js'

const ITEM_MONEY_FIELDS = ['unitPrice', 'amount']
const CONTRACT_MONEY_FIELDS = ['originalValue', 'currentValue', 'estimateTotal']

const notFound = () => new AppError(404, 'Không tìm thấy hợp đồng', 'CONTRACT_NOT_FOUND')
const locked = () =>
  new AppError(409, 'Hợp đồng đã ký: dự toán đã khoá, mọi thay đổi phải lập phiếu phát sinh', 'CONTRACT_LOCKED')

// Tổng dự toán tính bằng SQL, trả về chuỗi để không mất chính xác khi qua số thực JS.
const sumItems = async (contractId, transaction) => {
  const [rows] = await sequelize.query(
    'SELECT COALESCE(SUM(amount), 0)::text AS total FROM boq_items WHERE contract_id = :contractId AND deleted_at IS NULL',
    { replacements: { contractId }, transaction },
  )
  return rows[0].total
}

const omit = (obj, fields) => Object.fromEntries(Object.entries(obj).filter(([key]) => !fields.includes(key)))

// Quyền của người đang xem trên hợp đồng, để giao diện ẩn nút. Server vẫn kiểm tra lại ở từng API.
const permissionsFor = async (projectId, user) => {
  const showMoney = await canViewFinance(projectId, user)
  const canManage = user.role === 'ADMIN' || (user.role !== 'BOD' && showMoney)
  const canSign = canManage && (user.role === 'ADMIN' || (await isProjectLead(projectId, user.userId)))
  return { canViewFinance: showMoney, canManage, canSign }
}

// Người không có quyền xem tiền chỉ nhận tên, đơn vị, khối lượng (quyết định 14/12: "thợ không thấy giá").
const present = (contract, items, estimateTotal, permissions) => {
  const data = { ...contract.toJSON(), estimateTotal, items: items.map((i) => i.toJSON()), permissions }
  if (permissions.canViewFinance) return data
  return { ...omit(data, CONTRACT_MONEY_FIELDS), items: data.items.map((i) => omit(i, ITEM_MONEY_FIELDS)) }
}

const loadItems = (contractId) =>
  BoqItem.findAll({
    where: { contractId },
    attributes: ['id', 'groupName', 'name', 'unit', 'quantity', 'unitPrice', 'amount', 'sortOrder', 'notes', 'changeOrderId'],
    include: [{ model: ChangeOrder, as: 'changeOrder', attributes: ['id', 'code'] }],
    order: [['sortOrder', 'ASC'], ['id', 'ASC']],
  })

const loadContractView = async (contract, user) => {
  const [items, estimateTotal, permissions] = await Promise.all([
    loadItems(contract.id),
    sumItems(contract.id),
    permissionsFor(contract.projectId, user),
  ])
  return present(contract, items, estimateTotal, permissions)
}

const contractInclude = [{ model: User, as: 'signer', attributes: ['id', 'fullName'] }]

const assertCodeAvailable = async (code, exceptId = null) => {
  const existing = await Contract.findOne({ where: { code }, attributes: ['id'] })
  if (existing && existing.id !== exceptId) {
    throw new AppError(409, `Số hợp đồng "${code}" đã được dùng`, 'CONTRACT_CODE_EXISTS')
  }
}

// Danh sách hợp đồng có tiền nên chỉ gồm dự án người dùng được xem tài chính:
// Admin, BOD xem tất cả; người khác chỉ thấy dự án mình là Trưởng/Phó.
export const listContracts = async ({ page = 1, limit = 20, search, status }, user) => {
  const where = {}
  if (!['ADMIN', 'BOD'].includes(user.role)) {
    where.projectId = await getUserManagedProjectIds(user.userId)
  }
  if (status) where.status = status
  if (search) {
    where[Op.or] = [{ code: { [Op.iLike]: `%${search}%` } }, { '$project.name$': { [Op.iLike]: `%${search}%` } }]
  }

  const { count, rows } = await Contract.findAndCountAll({
    where,
    attributes: [
      'id', 'projectId', 'code', 'status', 'signedDate', 'originalValue', 'currentValue', 'createdAt',
      // Tổng dự toán (cho hợp đồng nháp) và số phiếu chờ khách duyệt tính trong cùng một truy vấn, tránh N+1.
      [sequelize.literal(`(SELECT COALESCE(SUM(b.amount), 0)::text FROM boq_items b
        WHERE b.contract_id = "Contract"."id" AND b.deleted_at IS NULL)`), 'estimateTotal'],
      [sequelize.literal(`(SELECT COUNT(*)::int FROM change_orders co
        WHERE co.contract_id = "Contract"."id" AND co.status = 'PENDING_CUSTOMER' AND co.deleted_at IS NULL)`), 'pendingChangeOrders'],
    ],
    include: [
      {
        model: Project,
        as: 'project',
        attributes: ['id', 'name'],
        required: true,
        include: [{ model: Customer, as: 'customer', attributes: ['id', 'name'] }],
      },
    ],
    order: [['createdAt', 'DESC'], ['id', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  })

  return { contracts: rows.map((r) => r.toJSON()), total: count, page, totalPages: Math.ceil(count / limit) }
}

export const getProjectContract = async (projectId, user) => {
  await assertCanViewProject(projectId, user)
  const contract = await Contract.findOne({ where: { projectId }, include: contractInclude })
  if (!contract) {
    return { contract: null, permissions: await permissionsFor(projectId, user) }
  }
  return { contract: await loadContractView(contract, user) }
}

export const createContract = async (projectId, data, user) => {
  const project = await Project.findByPk(projectId, { attributes: ['id', 'name'] })
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')
  await assertCanManageFinance(projectId, user)

  if (await Contract.count({ where: { projectId } })) {
    throw new AppError(409, 'Dự án đã có hợp đồng. Thay đổi sau khi ký thì lập phiếu phát sinh.', 'CONTRACT_EXISTS')
  }
  await assertCodeAvailable(data.code)

  const contract = await Contract.create({ ...data, projectId, createdBy: user.userId })
  await logActivity(user.userId, 'CREATE', 'CONTRACT', contract.id, { projectId, code: contract.code })
  return loadContractView(contract, user)
}

// Lấy hợp đồng và kiểm tra quyền sửa. Có transaction thì khoá dòng hợp đồng (FOR UPDATE)
// để thao tác dự toán và thao tác ký không chạy chồng lên nhau.
const loadForEdit = async (contractId, user, transaction) => {
  const contract = await Contract.findByPk(contractId, transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {})
  if (!contract) throw notFound()
  await assertCanManageFinance(contract.projectId, user)
  return contract
}

export const updateContract = async (contractId, data, user) => {
  const contract = await loadForEdit(contractId, user)
  if (contract.status !== 'DRAFT' && data.code !== undefined && data.code !== contract.code) {
    throw new AppError(409, 'Hợp đồng đã ký thì không đổi số hợp đồng', 'CONTRACT_LOCKED')
  }
  if (data.code) await assertCodeAvailable(data.code, contract.id)

  await contract.update(data)
  await logActivity(user.userId, 'UPDATE', 'CONTRACT', contract.id, { projectId: contract.projectId, code: contract.code })
  return loadContractView(contract, user)
}

export const deleteContract = async (contractId, user) => {
  const contract = await loadForEdit(contractId, user)
  if (contract.status !== 'DRAFT') {
    throw new AppError(409, 'Chỉ xoá được hợp đồng nháp', 'CONTRACT_LOCKED')
  }
  await sequelize.transaction(async (transaction) => {
    await BoqItem.destroy({ where: { contractId: contract.id }, transaction })
    await contract.destroy({ transaction })
  })
  await logActivity(user.userId, 'DELETE', 'CONTRACT', contract.id, { projectId: contract.projectId, code: contract.code })
}

// Ký hợp đồng: chốt giá trị ký = tổng dự toán lúc này, tính và ghi trong một câu SQL.
export const signContract = async (contractId, { signedDate }, user) => {
  const contract = await sequelize.transaction(async (transaction) => {
    const draft = await loadForEdit(contractId, user, transaction)
    if (user.role !== 'ADMIN' && !(await isProjectLead(draft.projectId, user.userId))) {
      throw new AppError(403, 'Chỉ Trưởng dự án mới được ký hợp đồng', 'FORBIDDEN')
    }
    if (draft.status !== 'DRAFT') throw new AppError(409, 'Hợp đồng đã được ký', 'CONTRACT_ALREADY_SIGNED')
    if (!(await BoqItem.count({ where: { contractId: draft.id }, transaction }))) {
      throw new AppError(400, 'Cần ít nhất một hạng mục dự toán trước khi ký', 'CONTRACT_EMPTY')
    }

    await sequelize.query(
      `UPDATE contracts
       SET status = 'SIGNED', signed_date = :signedDate, signed_at = NOW(), signed_by = :userId,
           original_value = t.total, current_value = t.total
       FROM (SELECT COALESCE(SUM(amount), 0) AS total FROM boq_items
             WHERE contract_id = :contractId AND deleted_at IS NULL) t
       WHERE contracts.id = :contractId`,
      { replacements: { signedDate, userId: user.userId, contractId: draft.id }, transaction },
    )
    return draft.reload({ include: contractInclude, transaction })
  })

  await logActivity(user.userId, 'SIGN', 'CONTRACT', contract.id, {
    projectId: contract.projectId,
    code: contract.code,
    value: contract.originalValue,
  })
  return loadContractView(contract, user)
}

// ---------------------------------------------------------------------------
// Hạng mục dự toán: chỉ thêm, sửa, xoá khi hợp đồng còn nháp.
// ---------------------------------------------------------------------------

const editDraftItems = (contractId, user, work) =>
  sequelize.transaction(async (transaction) => {
    const contract = await loadForEdit(contractId, user, transaction)
    if (contract.status !== 'DRAFT') throw locked()
    return work(contract, transaction)
  })

const findItem = async (itemId) => {
  const item = await BoqItem.findByPk(itemId, { attributes: ['id', 'contractId'] })
  if (!item) throw new AppError(404, 'Không tìm thấy hạng mục', 'BOQ_ITEM_NOT_FOUND')
  return item
}

export const addItem = async (contractId, data, user) => {
  const item = await editDraftItems(contractId, user, async (contract, transaction) => {
    const maxOrder = (await BoqItem.max('sortOrder', { where: { contractId: contract.id }, transaction })) ?? 0
    return BoqItem.create({ ...data, contractId: contract.id, sortOrder: maxOrder + 1 }, { transaction })
  })
  await logActivity(user.userId, 'CREATE', 'BOQ_ITEM', item.id, { contractId: item.contractId, name: item.name })
  return item.reload()
}

export const updateItem = async (itemId, data, user) => {
  const { contractId } = await findItem(itemId)
  const item = await editDraftItems(contractId, user, async (_, transaction) => {
    const target = await BoqItem.findByPk(itemId, { transaction })
    return target.update(data, { transaction })
  })
  await logActivity(user.userId, 'UPDATE', 'BOQ_ITEM', item.id, { contractId, name: item.name })
  return item.reload()
}

export const deleteItem = async (itemId, user) => {
  const { contractId } = await findItem(itemId)
  await editDraftItems(contractId, user, (_, transaction) => BoqItem.destroy({ where: { id: itemId }, transaction }))
  await logActivity(user.userId, 'DELETE', 'BOQ_ITEM', itemId, { contractId })
}
