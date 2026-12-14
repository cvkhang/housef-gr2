import { Op } from 'sequelize'
import { Customer, Project } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { logActivity } from './activity.service.js'

export const getCustomers = async ({ page = 1, limit = 20, search }) => {
  const where = {}
  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { phone: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
    ]
  }

  const { count, rows } = await Customer.findAndCountAll({
    where,
    limit,
    offset: (page - 1) * limit,
    order: [['name', 'ASC']],
  })

  return {
    customers: rows,
    total: count,
    page,
    totalPages: Math.ceil(count / limit),
  }
}

export const getCustomerById = async (id) => {
  const customer = await Customer.findByPk(id, {
    include: [{
      model: Project,
      as: 'projects',
      attributes: ['id', 'name', 'status', 'branch', 'startDate', 'endDate'],
    }],
    order: [[{ model: Project, as: 'projects' }, 'createdAt', 'DESC']],
  })
  if (!customer) throw new AppError(404, 'Không tìm thấy khách hàng', 'CUSTOMER_NOT_FOUND')
  return customer
}

export const createCustomer = async (data, user) => {
  const customer = await Customer.create(data)
  await logActivity(user.userId, 'CREATE', 'CUSTOMER', customer.id, { name: customer.name })
  return customer
}

export const updateCustomer = async (id, data, user) => {
  const customer = await Customer.findByPk(id)
  if (!customer) throw new AppError(404, 'Không tìm thấy khách hàng', 'CUSTOMER_NOT_FOUND')
  await customer.update(data)
  await logActivity(user.userId, 'UPDATE', 'CUSTOMER', customer.id, { name: customer.name })
  return customer
}

// Khách đã gắn với dự án thì không xoá, vì hợp đồng và phiếu phát sinh của dự án cần thông tin bên ký.
export const deleteCustomer = async (id, user) => {
  const customer = await Customer.findByPk(id)
  if (!customer) throw new AppError(404, 'Không tìm thấy khách hàng', 'CUSTOMER_NOT_FOUND')

  const projectCount = await Project.count({ where: { customerId: customer.id } })
  if (projectCount > 0) {
    throw new AppError(409, `Khách hàng đang có ${projectCount} dự án, không thể xoá`, 'CUSTOMER_HAS_PROJECTS')
  }

  await customer.destroy()
  await logActivity(user.userId, 'DELETE', 'CUSTOMER', customer.id, { name: customer.name })
  return true
}

// Dùng khi tạo/sửa dự án: chặn gán dự án cho khách không tồn tại (hoặc đã xoá).
export const assertCustomerExists = async (customerId) => {
  if (customerId === null || customerId === undefined) return
  const exists = await Customer.count({ where: { id: customerId } })
  if (!exists) throw new AppError(400, 'Khách hàng không tồn tại', 'CUSTOMER_NOT_FOUND')
}
