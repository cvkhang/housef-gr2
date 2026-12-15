
import { QueryTypes } from 'sequelize'
import { Acceptance, Contract, Payment, PaymentMilestone, User, sequelize } from '../models/index.js'
import { logActivity } from './activity.service.js'
import { assertCanManageFinance, assertCanViewProject, assertCustomerOwnsProject, canViewFinance } from '../utils/project-auth.js'
import { PAYMENT_DUE_TYPE, USER_ROLE } from '../utils/constants.js'
import AppError from '../utils/app-error.js'

const contractFields = ['id', 'originalValue', 'currentValue', 'status']

const assertCanRead = async (projectId, user) => {
  if (user.role === USER_ROLE.CUSTOMER) return assertCustomerOwnsProject(projectId, user)
  await assertCanViewProject(projectId, user)
  if (!(await canViewFinance(projectId, user))) throw new AppError(403, 'Bạn không có quyền xem tài chính', 'FORBIDDEN')
}

const findContract = (projectId, transaction) => Contract.findOne({
  where: { projectId }, attributes: contractFields,
  transaction, lock: transaction?.LOCK.UPDATE,
})

const signedContract = async (projectId, transaction) => {
  const contract = await findContract(projectId, transaction)
  if (contract?.status !== 'SIGNED') throw new AppError(409, 'Cần ký hợp đồng trước khi lập lịch thanh toán', 'CONTRACT_NOT_SIGNED')
  return contract
}

// Phần lẻ khi làm tròn và chênh lệch do phát sinh đều nằm ở đợt quyết toán.
const getMilestones = (contractId, transaction) => sequelize.query(
  `WITH scheduled AS (
    SELECT m.id, m.title, m.position, m.percentage, m.due_type, m.due_date, m.acceptance_id, m.is_settlement,
           c.current_value, CASE WHEN a.status = 'DRAFT' THEN NULL
                WHEN a.status = 'CHANGES_REQUESTED' THEN a.history->-2->>'title'
                ELSE a.title END AS acceptance_title,
           CASE WHEN m.due_type = 'ACCEPTANCE'
             THEN (a.confirmed_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date ELSE m.due_date END AS effective_due_date,
           ROUND(c.original_value * m.percentage / 100) AS original_amount
    FROM payment_milestones m
    JOIN contracts c ON c.id = m.contract_id
    LEFT JOIN acceptances a ON a.id = m.acceptance_id AND a.deleted_at IS NULL
    WHERE m.contract_id = :contractId AND m.deleted_at IS NULL
  ), amounts AS (
    SELECT s.*, CASE WHEN is_settlement THEN current_value - COALESCE(
      SUM(original_amount) FILTER (WHERE NOT is_settlement) OVER (), 0
    ) ELSE original_amount END AS amount
    FROM scheduled s
  ), paid AS (
    SELECT p.milestone_id, SUM(p.amount) AS amount FROM payments p
    JOIN scheduled s ON s.id = p.milestone_id
    WHERE p.deleted_at IS NULL GROUP BY p.milestone_id
  )
  SELECT a.id, title, percentage::text, due_type AS "dueType", due_date AS "dueDate",
         acceptance_id AS "acceptanceId", acceptance_title AS "acceptanceTitle",
         is_settlement AS "isSettlement", effective_due_date AS "effectiveDueDate",
         current_value::text AS "currentValue", a.amount::text,
         COALESCE(p.amount, 0)::text AS "paidAmount",
         GREATEST(a.amount - COALESCE(p.amount, 0), 0)::text AS "remainingAmount",
         CASE
           WHEN a.amount <= COALESCE(p.amount, 0) AND (p.amount IS NOT NULL OR effective_due_date <= (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date) THEN 'PAID'
           WHEN p.amount > 0 THEN 'PARTIAL'
           WHEN effective_due_date <= (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date THEN 'DUE'
           ELSE 'NOT_DUE'
         END AS status,
         COALESCE(effective_due_date <= (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, FALSE) AS "isDue"
  FROM amounts a LEFT JOIN paid p ON p.milestone_id = a.id ORDER BY position`,
  { replacements: { contractId }, type: QueryTypes.SELECT, transaction },
)

export const getPaymentSummary = async (projectId, user) => {
  await assertCanRead(projectId, user)
  const contract = await findContract(projectId)
  if (contract?.status !== 'SIGNED') return { summary: null, milestones: [], signed: false, canEditPlan: false }

  const rows = await getMilestones(contract.id)
  const currentValue = rows[0]?.currentValue ?? contract.currentValue
  const totalPaid = rows.reduce((total, { paidAmount }) => total + BigInt(paidAmount), 0n)
  const dueUnpaid = rows.reduce((total, row) => total + (row.isDue ? BigInt(row.remainingAmount) : 0n), 0n)
  return {
    signed: true,
    summary: { currentValue, totalPaid: String(totalPaid), remaining: String(BigInt(currentValue) - totalPaid), dueUnpaid: String(dueUnpaid) },
    milestones: rows.map(({ id, title, percentage, dueType, dueDate, acceptanceId, acceptanceTitle, isSettlement,
      effectiveDueDate, amount, paidAmount, remainingAmount, status }) => ({
      id, title, percentage, dueType, dueDate, acceptanceId, acceptanceTitle, isSettlement,
      effectiveDueDate, amount, paidAmount, remainingAmount, status,
    })),
    canEditPlan: user.role !== USER_ROLE.CUSTOMER && totalPaid === 0n,
  }
}

const percentageUnits = (percentage) => {
  const [whole, fraction = ''] = String(percentage).split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

export const savePaymentPlan = async (projectId, milestones, user) => {
  await assertCanManageFinance(projectId, user)
  const settlement = milestones.filter(({ isSettlement }) => isSettlement)
  if (settlement.length !== 1 || settlement[0].dueType !== PAYMENT_DUE_TYPE.ACCEPTANCE) {
    throw new AppError(422, 'Chọn đúng một đợt quyết toán gắn với nghiệm thu bàn giao', 'INVALID_SETTLEMENT')
  }
  if (milestones.reduce((total, { percentage }) => total + percentageUnits(percentage), 0) !== 10000) {
    throw new AppError(422, 'Tổng tỷ lệ các đợt phải bằng 100%', 'INVALID_PAYMENT_PERCENTAGE')
  }

  await sequelize.transaction(async (transaction) => {
    const contract = await signedContract(projectId, transaction)
    const acceptanceIds = [...new Set(milestones.map(({ acceptanceId }) => acceptanceId).filter(Boolean))]
    const acceptanceCount = await Acceptance.count({ where: { id: acceptanceIds, contractId: contract.id }, transaction })
    if (acceptanceCount !== acceptanceIds.length) throw new AppError(422, 'Phiếu nghiệm thu phải thuộc cùng hợp đồng', 'INVALID_PAYMENT_ACCEPTANCE')

    const received = await Payment.findOne({
      attributes: ['id'], transaction,
      include: [{ model: PaymentMilestone, as: 'milestone', attributes: [], where: { contractId: contract.id } }],
    })
    if (received) throw new AppError(409, 'Lịch thanh toán đã có khoản thu và không thể thay thế', 'PAYMENT_PLAN_LOCKED')

    await PaymentMilestone.destroy({ where: { contractId: contract.id }, transaction })
    await PaymentMilestone.bulkCreate(milestones.map((milestone, index) => ({
      ...milestone, contractId: contract.id, position: index + 1,
    })), { transaction })
    await logActivity(user.userId, 'UPDATE', 'PAYMENT_PLAN', contract.id, { projectId, milestones }, transaction)
  })
  return getPaymentSummary(projectId, user)
}

const findMilestone = async (contractId, id, transaction) => {
  const milestone = await PaymentMilestone.findOne({ where: { contractId, id }, attributes: ['id'], transaction })
  if (!milestone) throw new AppError(404, 'Không tìm thấy đợt thanh toán', 'MILESTONE_NOT_FOUND')
  return milestone
}

export const listPayments = async (projectId, id, { page = 1, limit = 20 }, user) => {
  await assertCanRead(projectId, user)
  const contract = await findContract(projectId)
  await findMilestone(contract?.id ?? 0, id)
  const isCustomer = user.role === USER_ROLE.CUSTOMER
  const { rows, count } = await Payment.findAndCountAll({
    where: { milestoneId: id },
    attributes: isCustomer ? ['id', 'amount', 'receivedOn'] : ['id', 'amount', 'receivedOn', 'note', 'createdAt'],
    include: isCustomer ? [] : [{ model: User, as: 'receiver', attributes: ['fullName'] }],
    limit: Number(limit), offset: (page - 1) * limit, order: [['receivedOn', 'DESC'], ['id', 'DESC']],
  })
  return { payments: rows, total: count, totalPages: Math.ceil(count / limit) }
}

export const recordPayment = async (projectId, id, { amount, receivedOn, note = '', requestId }, user) => {
  await assertCanManageFinance(projectId, user)
  return sequelize.transaction(async (transaction) => {
    const contract = await signedContract(projectId, transaction)
    await findMilestone(contract.id, id, transaction)
    const existing = await Payment.findOne({ where: { requestId }, transaction })
    if (existing) {
      if (existing.milestoneId === id && BigInt(existing.amount) === BigInt(amount) &&
        existing.receivedOn === receivedOn && existing.note === note && existing.receivedBy === user.userId) return existing
      throw new AppError(409, 'Mã ghi thu đã được dùng cho khoản thu khác', 'PAYMENT_REQUEST_CONFLICT')
    }

    const today = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format()
    if (receivedOn > today) throw new AppError(422, 'Ngày thu không được ở tương lai', 'INVALID_PAYMENT_DATE')

    const milestones = await getMilestones(contract.id, transaction)
    const milestone = milestones.find((item) => item.id === id)
    const totalPaid = milestones.reduce((total, item) => total + BigInt(item.paidAmount), 0n)
    if (BigInt(amount) > BigInt(milestone.remainingAmount) || totalPaid + BigInt(amount) > BigInt(contract.currentValue)) {
      throw new AppError(422, 'Số tiền thu vượt số tiền còn lại của đợt hoặc hợp đồng', 'PAYMENT_EXCEEDS_BALANCE')
    }
    const [payment, created] = await Payment.findOrCreate({
      where: { requestId }, defaults: { milestoneId: id, amount, receivedOn, note, receivedBy: user.userId }, transaction,
    })
    if (!created) throw new AppError(409, 'Mã ghi thu đã được dùng cho khoản thu khác', 'PAYMENT_REQUEST_CONFLICT')
    await logActivity(user.userId, 'CREATE', 'PAYMENT', payment.id, { projectId, milestoneId: id, amount, receivedOn }, transaction)
    return payment
  })
}
