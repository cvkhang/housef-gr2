import { Op } from 'sequelize'
import { sequelize, Acceptance, ChangeOrder, ChangeOrderItem, Contract, Project, ProjectMember, Task, TaskEvidence, User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { assertCustomerOwnsProject } from '../utils/project-auth.js'
import { withSignedUrls } from './storage.service.js'
import { CUSTOMER_VISIBLE_STATUSES, decideAsCustomer } from './change-order.service.js'
import { countPendingDesigns } from './design.service.js'

// Cổng khách hàng chỉ trả các cột khách được xem: không có ngân sách, chi phí thực tế,
// ghi chú nội bộ, người được giao việc hay điểm đánh giá.
const PROJECT_FIELDS = ['id', 'name', 'status', 'address', 'projectType', 'startDate', 'endDate']

// Đếm công việc theo trạng thái cho nhiều dự án trong một truy vấn (bỏ việc đã huỷ).
const countTasks = async (projectIds) => {
  const result = new Map(projectIds.map((id) => [id, { total: 0, done: 0, byStatus: {} }]))
  if (projectIds.length === 0) return result

  const rows = await sequelize.query(
    `SELECT project_id AS "projectId", status, COUNT(*)::int AS count
     FROM tasks
     WHERE project_id IN (:projectIds) AND deleted_at IS NULL AND status <> 'CANCELLED' AND warranty_request_id IS NULL
     GROUP BY project_id, status`,
    { replacements: { projectIds }, type: sequelize.QueryTypes.SELECT },
  )
  for (const row of rows) {
    const entry = result.get(row.projectId)
    entry.byStatus[row.status] = row.count
    entry.total += row.count
    if (row.status === 'DONE') entry.done += row.count
  }
  return result
}

export const listProjects = async (user) => {
  const projects = await Project.findAll({
    where: { customerId: user.customerId },
    attributes: PROJECT_FIELDS,
    order: [['createdAt', 'DESC']],
  })
  const counts = await countTasks(projects.map((p) => p.id))
  return projects.map((p) => ({ ...p.toJSON(), tasks: counts.get(p.id) }))
}

export const getProject = async (projectId, user) => {
  const project = await assertCustomerOwnsProject(projectId, user, PROJECT_FIELDS)

  const [counts, pendingChangeOrders, pendingDesigns, pendingAcceptances, lead] = await Promise.all([
    countTasks([project.id]),
    ChangeOrder.count({
      where: { status: 'PENDING_CUSTOMER' },
      include: [{ model: Contract, as: 'contract', attributes: [], where: { projectId: project.id } }],
    }),
    countPendingDesigns(project.id),
    Acceptance.count({
      where: { status: 'PENDING_CUSTOMER' },
      include: [{ model: Contract, as: 'contract', attributes: [], where: { projectId: project.id } }],
    }),
    ProjectMember.findOne({
      where: { projectId: project.id, roleInProject: 'LEAD' },
      attributes: ['userId'],
      include: [{ model: User, as: 'user', attributes: ['fullName', 'phone', 'email'] }],
    }),
  ])

  return {
    ...project.toJSON(),
    tasks: counts.get(project.id),
    pendingChangeOrders,
    pendingDesigns,
    pendingAcceptances,
    // Người khách liên hệ: Trưởng dự án.
    contact: lead?.user ?? null,
  }
}

export const listTasks = async (projectId, user, { page = 1, limit = 50 }) => {
  await assertCustomerOwnsProject(projectId, user)
  const { count, rows } = await Task.findAndCountAll({
    where: { projectId, status: { [Op.ne]: 'CANCELLED' }, warrantyRequestId: null },
    attributes: ['id', 'title', 'status', 'dueDate', 'completedAt'],
    order: [[sequelize.literal('due_date IS NULL'), 'ASC'], ['dueDate', 'ASC'], ['id', 'ASC']],
    limit,
    offset: (page - 1) * limit,
  })
  return { tasks: rows, total: count, page, totalPages: Math.ceil(count / limit) }
}

// QĐ-18: chỉ ảnh jpg, png của công việc đã duyệt, đúng vòng nộp được duyệt
// (vòng = số lần bị trả lại + 1), trừ ảnh quản lý đã ẩn.
export const listPhotos = async (projectId, user, { page = 1, limit = 24 }) => {
  await assertCustomerOwnsProject(projectId, user)
  const { count, rows } = await TaskEvidence.findAndCountAll({
    where: {
      fileType: ['image/jpeg', 'image/png'],
      hiddenFromCustomer: false,
      [Op.and]: sequelize.where(
        sequelize.col('TaskEvidence.submission_round'),
        Op.eq,
        sequelize.literal('"task"."rejection_count" + 1'),
      ),
    },
    attributes: ['id', 'filePath', 'fileName', 'createdAt'],
    include: [{
      model: Task,
      as: 'task',
      attributes: ['id', 'title', 'completedAt'],
      where: { projectId, status: 'DONE', warrantyRequestId: null },
    }],
    order: [[{ model: Task, as: 'task' }, 'completedAt', 'DESC'], ['id', 'ASC']],
    limit,
    offset: (page - 1) * limit,
  })
  const photos = await withSignedUrls(rows.map((r) => r.toJSON()))
  return { photos, total: count, page, totalPages: Math.ceil(count / limit) }
}

// ---------------------------------------------------------------------------
// Phiếu phát sinh trên cổng: khách xem phiếu đã gửi cho mình, duyệt hoặc từ chối.
// ---------------------------------------------------------------------------

const ORDER_FIELDS = ['id', 'code', 'title', 'reason', 'status', 'totalAmount', 'submittedAt', 'decidedAt', 'decisionVia', 'decisionNote']

export const listChangeOrders = async (projectId, user, { page = 1, limit = 20 }) => {
  await assertCustomerOwnsProject(projectId, user)
  const contract = await Contract.findOne({ where: { projectId }, attributes: ['id', 'code', 'originalValue', 'currentValue'] })
  if (!contract) return { contract: null, changeOrders: [], total: 0, page, totalPages: 0 }

  const { count, rows } = await ChangeOrder.findAndCountAll({
    where: { contractId: contract.id, status: CUSTOMER_VISIBLE_STATUSES },
    attributes: ORDER_FIELDS.filter((f) => f !== 'reason' && f !== 'decisionNote'),
    // Phiếu chờ khách duyệt lên đầu, còn lại mới nhất trước.
    order: [[sequelize.literal("status = 'PENDING_CUSTOMER'"), 'DESC'], ['submittedAt', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  })
  return { contract, changeOrders: rows, total: count, page, totalPages: Math.ceil(count / limit) }
}

// Khách không thấy ảnh bằng chứng, người lập phiếu hay lịch sử nội bộ; chỉ nội dung phiếu và quyết định.
export const getChangeOrder = async (id, user) => {
  const order = await ChangeOrder.findByPk(id, {
    attributes: ORDER_FIELDS,
    include: [{ model: Contract, as: 'contract', attributes: ['id', 'code', 'projectId', 'currentValue'] }],
  })
  if (!order || !CUSTOMER_VISIBLE_STATUSES.includes(order.status)) {
    throw new AppError(404, 'Không tìm thấy phiếu phát sinh', 'CHANGE_ORDER_NOT_FOUND')
  }
  await assertCustomerOwnsProject(order.contract.projectId, user)

  const items = await ChangeOrderItem.findAll({
    where: { changeOrderId: order.id },
    attributes: ['id', 'groupName', 'name', 'unit', 'quantity', 'unitPrice', 'amount'],
    order: [['sortOrder', 'ASC'], ['id', 'ASC']],
  })
  return { ...order.toJSON(), items }
}

export const decideChangeOrder = async (id, approved, data, user) => {
  await decideAsCustomer(id, approved, data, user)
  return getChangeOrder(id, user)
}
