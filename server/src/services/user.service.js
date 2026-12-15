import { Op } from 'sequelize'
import bcrypt from 'bcryptjs'
import { User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { logActivity } from './activity.service.js'

export const getUsers = async ({ page = 1, limit = 10, search, role, status, department, branch }) => {
  const offset = (page - 1) * limit
  const where = {}

  if (search) {
    where[Op.or] = [
      { fullName: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { position: { [Op.iLike]: `%${search}%` } },
      { phone: { [Op.iLike]: `%${search}%` } },
    ]
  }

  // Tài khoản khách quản lý ở trang Khách hàng, không lẫn vào danh sách nhân viên.
  where.role = role || { [Op.ne]: 'CUSTOMER' }
  if (status) where.status = status
  if (department) where.department = department
  if (branch) where.branch = branch

  const { count, rows } = await User.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    attributes: { exclude: ['password'] }
  })

  return {
    users: rows,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / limit),
  }
}

export const createUser = async (userData, currentUser) => {
  const existingUser = await User.findOne({ 
    where: { email: userData.email },
    paranoid: false
  })

  // Hash mật khẩu
  const salt = await bcrypt.genSalt(10)
  const hashedPassword = await bcrypt.hash(userData.password, salt)

  let user;

  if (existingUser) {
    if (existingUser.deletedAt) {
      // Khôi phục tài khoản cũ đã bị xóa
      await existingUser.restore()
      user = await existingUser.update({
        ...userData,
        password: hashedPassword,
        status: userData.status || 'ACTIVE',
        // Email có thể từng là tài khoản khách đã xoá.
        customerId: null,
        mustChangePassword: false,
      })
    } else {
      throw new AppError(400, 'Email đã được đăng ký', 'EMAIL_IN_USE')
    }
  } else {
    user = await User.create({
      ...userData,
      password: hashedPassword,
    })
  }

  const userJSON = user.toJSON()
  delete userJSON.password
  
  if (currentUser) {
    await logActivity(currentUser.userId, 'CREATE', 'USER', user.id, { name: user.fullName })
  }
  
  return userJSON
}

export const updateUser = async (id, updateData, currentUser) => {
  const user = await User.findByPk(id)
  if (!user) throw new AppError(404, 'Không tìm thấy người dùng', 'USER_NOT_FOUND')
  if (user.role === 'CUSTOMER') {
    throw new AppError(400, 'Tài khoản khách hàng quản lý ở trang Khách hàng', 'CUSTOMER_ACCOUNT')
  }

  if (updateData.email && updateData.email !== user.email) {
    const existingEmail = await User.findOne({ 
      where: { email: updateData.email },
      paranoid: false
    })
    if (existingEmail) throw new AppError(400, 'Email đã được sử dụng (có thể bởi một tài khoản đã bị khóa/xóa)', 'EMAIL_IN_USE')
  }

  if (updateData.password) {
    const salt = await bcrypt.genSalt(10)
    updateData.password = await bcrypt.hash(updateData.password, salt)
  }

  await user.update(updateData)

  const userJSON = user.toJSON()
  delete userJSON.password
  
  if (currentUser) {
    await logActivity(currentUser.userId, 'UPDATE', 'USER', user.id, { name: user.fullName })
  }

  return userJSON
}

export const deleteUser = async (id, currentUser) => {
  const user = await User.findByPk(id)
  if (!user) throw new AppError(404, 'Không tìm thấy người dùng', 'USER_NOT_FOUND')

  // Khóa tài khoản trước khi xóa mềm
  await user.update({ status: 'LOCKED' })
  const name = user.fullName
  await user.destroy()

  if (currentUser) {
    await logActivity(currentUser.userId, 'DELETE', 'USER', id, { name })
  }

  return { message: 'Đã xóa và khóa tài khoản thành công' }
}
