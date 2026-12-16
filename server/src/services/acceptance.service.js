import { companyHeader } from '../config/company.js'
import { Op } from 'sequelize'
import { Acceptance, Contract, Customer, Project, Task, User, sequelize } from '../models/index.js'
import { logActivity } from './activity.service.js'
import { renderPdf } from './pdf.service.js'
import AppError from '../utils/app-error.js'
import { ACCEPTANCE_STATUS as STATUS, TASK_STATUS, USER_ROLE } from '../utils/constants.js'
import { assertCanManageProject, assertCanViewProject, assertCustomerOwnsProject } from '../utils/project-auth.js'

const listFields = ['id', 'title', 'status', 'confirmedAt', 'round']
const detailFields = [...listFields, 'description', 'tasks', 'history']
const contractFields = ['id', 'projectId', 'status', 'code']

export const listAcceptances = async (projectId, { page = 1, limit = 20 }, user) => {
  const isCustomer = user.role === USER_ROLE.CUSTOMER
  if (isCustomer) await assertCustomerOwnsProject(projectId, user)
  else await assertCanViewProject(projectId, user)

  const contract = await Contract.findOne({ where: { projectId }, attributes: ['id', 'status'] })
  if (!contract) return { acceptances: [], total: 0, totalPages: 0, page, signed: false }

  const where = { contractId: contract.id }
  if (isCustomer) where.status = { [Op.ne]: STATUS.DRAFT }
  const attributes = isCustomer
    ? [...listFields.filter((field) => field !== 'title'), [
      sequelize.literal("CASE WHEN status = 'CHANGES_REQUESTED' THEN history->-2->>'title' ELSE title END"), 'title',
    ]]
    : listFields
  const { rows, count } = await Acceptance.findAndCountAll({
    where, attributes, limit: Number(limit), offset: (page - 1) * limit,
    order: [[sequelize.literal("CASE WHEN status = 'PENDING_CUSTOMER' THEN 0 ELSE 1 END"), 'ASC'], ['id', 'DESC']],
  })
  return { acceptances: rows, total: count, totalPages: Math.ceil(count / limit), page, signed: contract.status === 'SIGNED' }
}

const findAcceptance = async (projectId, id, user, transaction) => {
  const isCustomer = user.role === USER_ROLE.CUSTOMER
  if (isCustomer) await assertCustomerOwnsProject(projectId, user)
  else await assertCanViewProject(projectId, user)

  const contract = await Contract.findOne({ where: { projectId }, attributes: contractFields })
  const acceptance = contract && await Acceptance.findOne({
    where: { id, contractId: contract.id }, attributes: detailFields,
    transaction, lock: transaction?.LOCK.UPDATE,
  })
  if (!acceptance || (isCustomer && acceptance.status === STATUS.DRAFT)) {
    throw new AppError(404, 'Không tìm thấy phiếu nghiệm thu', 'ACCEPTANCE_NOT_FOUND')
  }
  return { acceptance, contract }
}

export const getAcceptance = async (projectId, id, user) => {
  const { acceptance } = await findAcceptance(projectId, id, user)
  if (user.role === USER_ROLE.CUSTOMER && acceptance.status === STATUS.CHANGES_REQUESTED) {
    const { title, description, tasks } = acceptance.history.at(-2)
    return { ...acceptance.toJSON(), title, description, tasks }
  }
  return acceptance
}

const completedTasks = async (projectId, taskIds, transaction) => {
  const tasks = await Task.findAll({
    where: { projectId, id: taskIds, status: TASK_STATUS.DONE },
    attributes: ['id', 'title'], transaction, lock: transaction.LOCK.SHARE, order: [['id', 'ASC']],
  })
  if (tasks.length !== taskIds.length) {
    throw new AppError(422, 'Chỉ chọn công việc đã hoàn thành trong dự án này', 'INVALID_ACCEPTANCE_TASKS')
  }
  // Giữ tên lúc gửi để biên bản giữ đúng phạm vi khách đã xem.
  return tasks.map(({ id, title }) => ({ id, title }))
}

export const createAcceptance = async (projectId, { title, description, taskIds }, user) => {
  await assertCanManageProject(projectId, user)
  return sequelize.transaction(async (transaction) => {
    const contract = await Contract.findOne({ where: { projectId, status: 'SIGNED' }, attributes: ['id'], transaction })
    if (!contract) throw new AppError(409, 'Cần ký hợp đồng trước khi lập phiếu nghiệm thu', 'CONTRACT_NOT_SIGNED')
    const tasks = await completedTasks(projectId, taskIds, transaction)
    const record = await Acceptance.create({ contractId: contract.id, title, description, tasks, createdBy: user.userId }, { transaction })
    await logActivity(user.userId, 'CREATE', 'ACCEPTANCE', record.id, { projectId }, transaction)
    return record
  })
}

export const updateAcceptance = async (projectId, id, { title, description, taskIds }, user) => {
  await assertCanManageProject(projectId, user)
  return sequelize.transaction(async (transaction) => {
    const { acceptance } = await findAcceptance(projectId, id, user, transaction)
    if (![STATUS.DRAFT, STATUS.CHANGES_REQUESTED].includes(acceptance.status)) {
      throw new AppError(409, 'Chỉ sửa được phiếu nháp hoặc phiếu đang cần xử lý lại', 'ACCEPTANCE_STATE')
    }
    const tasks = await completedTasks(projectId, taskIds, transaction)
    await acceptance.update({ title, description, tasks }, { transaction })
    await logActivity(user.userId, 'UPDATE', 'ACCEPTANCE', id, { projectId }, transaction)
    return acceptance
  })
}

export const submitAcceptance = async (projectId, id, user) => {
  await assertCanManageProject(projectId, user)
  return sequelize.transaction(async (transaction) => {
    const { acceptance } = await findAcceptance(projectId, id, user, transaction)
    if (![STATUS.DRAFT, STATUS.CHANGES_REQUESTED].includes(acceptance.status)) {
      throw new AppError(409, 'Phiếu này đang chờ khách hoặc đã được xác nhận', 'ACCEPTANCE_STATE')
    }
    const project = await Project.findByPk(projectId, { attributes: ['customerId'], transaction })
    const account = project?.customerId && await User.findOne({
      where: { customerId: project.customerId, role: USER_ROLE.CUSTOMER, status: 'ACTIVE' },
      attributes: ['id'], transaction,
    })
    if (!account) throw new AppError(409, 'Dự án cần có tài khoản khách đang hoạt động để gửi phiếu', 'CUSTOMER_ACCOUNT_REQUIRED')

    const tasks = await completedTasks(projectId, acceptance.tasks.map(({ id: taskId }) => taskId), transaction)
    const round = acceptance.round + 1
    const history = [...acceptance.history, {
      status: STATUS.PENDING_CUSTOMER, at: new Date(), round,
      title: acceptance.title, description: acceptance.description, tasks,
    }]
    await acceptance.update({ tasks, round, history, status: STATUS.PENDING_CUSTOMER }, { transaction })
    await logActivity(user.userId, 'SUBMIT', 'ACCEPTANCE', id, { projectId, round }, transaction)
    return acceptance
  })
}

export const decideAcceptance = async (projectId, id, confirmed, { round, note }, user) =>
  sequelize.transaction(async (transaction) => {
    const { acceptance } = await findAcceptance(projectId, id, user, transaction)
    if (acceptance.status !== STATUS.PENDING_CUSTOMER || acceptance.round !== round) {
      throw new AppError(409, 'Phiếu đã thay đổi. Hãy mở lại phiếu trước khi phản hồi', 'ACCEPTANCE_STATE')
    }
    const status = confirmed ? STATUS.CONFIRMED : STATUS.CHANGES_REQUESTED
    const now = new Date()
    const account = await User.findByPk(user.userId, { attributes: ['fullName'], transaction })
    const history = [...acceptance.history, { status, at: now, round, note, customer: account?.fullName }]
    await acceptance.update({ status, history, confirmedAt: confirmed ? now : null }, { transaction })
    await logActivity(user.userId, confirmed ? 'APPROVE' : 'REQUEST_CHANGES', 'ACCEPTANCE', id, { projectId, round, note }, transaction)
    return acceptance
  })

export const getAcceptancePdf = async (projectId, id, user) => {
  const { acceptance, contract } = await findAcceptance(projectId, id, user)
  if (acceptance.status !== STATUS.CONFIRMED) {
    throw new AppError(409, 'Biên bản chỉ có sau khi khách xác nhận nghiệm thu', 'ACCEPTANCE_STATE')
  }
  const project = await Project.findByPk(projectId, {
    attributes: ['name'],
    include: [{ model: Customer, as: 'customer', attributes: ['name'] }],
  })
  const confirmation = acceptance.history.at(-1)
  return renderPdf({
    defaultStyle: { font: 'Roboto', fontSize: 11 },
    content: [
      companyHeader(),
      { text: 'Biên bản nghiệm thu', fontSize: 19, bold: true, margin: [0, 0, 0, 14] },
      { text: 'Phiếu NT-' + id + ' · Hợp đồng ' + contract.code },
      { text: 'Dự án: ' + project.name },
      { text: 'Khách hàng: ' + (project.customer?.name ?? confirmation.customer ?? '') },
      { text: acceptance.title, bold: true, margin: [0, 14, 0, 6] },
      { text: acceptance.description, margin: [0, 0, 0, 10] },
      { text: 'Công việc được nghiệm thu', bold: true },
      { ul: acceptance.tasks.map(({ title }) => title), margin: [0, 4, 0, 12] },
      { text: 'Xác nhận trên HouseF: ' + (confirmation.customer ?? '') + ' · ' + new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
      }).format(acceptance.confirmedAt) },
      { text: 'Lần gửi: ' + acceptance.round },
    ],
  })
}
