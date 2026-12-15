import { randomInt } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Op } from 'sequelize'
import { Customer, Project, User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { logActivity } from './activity.service.js'

// Thông tin tài khoản cổng khách hàng trả cho quản lý (không có mật khẩu).
const ACCOUNT_FIELDS = ['id', 'email', 'status', 'mustChangePassword', 'createdAt']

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
    include: [
      {
        model: Project,
        as: 'projects',
        attributes: ['id', 'name', 'status', 'branch', 'startDate', 'endDate'],
      },
      { model: User, as: 'account', attributes: ACCOUNT_FIELDS },
    ],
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
  // Tên hiển thị trong cổng lấy từ tài khoản, giữ khớp với tên khách.
  if (data.name) await User.update({ fullName: data.name }, { where: { customerId: customer.id } })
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

  await User.update({ status: 'LOCKED' }, { where: { customerId: customer.id } })
  await User.destroy({ where: { customerId: customer.id } })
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

// ---------------------------------------------------------------------------
// Tài khoản đăng nhập cổng khách hàng (QĐ-22: mỗi khách một tài khoản)
// ---------------------------------------------------------------------------

// Bỏ các ký tự dễ nhầm (0/O, 1/l/I) vì quản lý đọc mật khẩu tạm cho khách qua điện thoại, Zalo.
const PASSWORD_CHARS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'
const generateTempPassword = () =>
  Array.from({ length: 10 }, () => PASSWORD_CHARS[randomInt(PASSWORD_CHARS.length)]).join('')

const toAccount = (user) => Object.fromEntries(ACCOUNT_FIELDS.map((f) => [f, user[f]]))

const findAccount = async (customerId) => {
  const customer = await Customer.findByPk(customerId, {
    include: [{ model: User, as: 'account' }],
  })
  if (!customer) throw new AppError(404, 'Không tìm thấy khách hàng', 'CUSTOMER_NOT_FOUND')
  return customer
}

// Mật khẩu tạm chỉ trả về đúng một lần trong response này; CSDL chỉ lưu bản băm.
export const createAccount = async (customerId, { email }, user) => {
  const customer = await findAccount(customerId)
  if (customer.account) {
    throw new AppError(409, 'Khách hàng này đã có tài khoản', 'ACCOUNT_EXISTS')
  }
  const emailTaken = await User.count({ where: { email }, paranoid: false })
  if (emailTaken) throw new AppError(409, 'Email đã được dùng cho một tài khoản khác', 'EMAIL_IN_USE')

  const tempPassword = generateTempPassword()
  const account = await User.create({
    email,
    fullName: customer.name,
    phone: customer.phone,
    role: 'CUSTOMER',
    customerId: customer.id,
    mustChangePassword: true,
    password: await bcrypt.hash(tempPassword, 10),
  })

  await logActivity(user.userId, 'CREATE', 'CUSTOMER', customer.id, { name: customer.name, action: 'CREATE_ACCOUNT', email })
  return { account: toAccount(account), tempPassword }
}

export const resetAccountPassword = async (customerId, user) => {
  const customer = await findAccount(customerId)
  if (!customer.account) throw new AppError(404, 'Khách hàng chưa có tài khoản', 'ACCOUNT_NOT_FOUND')

  const tempPassword = generateTempPassword()
  await customer.account.update({ password: await bcrypt.hash(tempPassword, 10), mustChangePassword: true })

  await logActivity(user.userId, 'UPDATE', 'CUSTOMER', customer.id, { name: customer.name, action: 'RESET_PASSWORD' })
  return { account: toAccount(customer.account), tempPassword }
}

export const setAccountStatus = async (customerId, { status }, user) => {
  const customer = await findAccount(customerId)
  if (!customer.account) throw new AppError(404, 'Khách hàng chưa có tài khoản', 'ACCOUNT_NOT_FOUND')

  await customer.account.update({ status })
  await logActivity(user.userId, 'UPDATE', 'CUSTOMER', customer.id, { name: customer.name, action: status === 'LOCKED' ? 'LOCK_ACCOUNT' : 'UNLOCK_ACCOUNT' })
  return toAccount(customer.account)
}
