import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { logActivity } from './activity.service.js'

export const login = async (email, password) => {
  const user = await User.findOne({ where: { email } })
  if (!user) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS')
  }

  if (user.status === 'LOCKED') {
    throw new AppError(403, 'Account is locked. Please contact admin.', 'ACCOUNT_LOCKED')
  }

  const isMatch = await bcrypt.compare(password, user.password)
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS')
  }

  return issueSession(user)
}

const publicUser = (user) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  department: user.department,
  branch: user.branch,
  avatarUrl: user.avatarUrl,
  customerId: user.customerId,
  mustChangePassword: user.mustChangePassword,
})

const issueSession = (user) => {
  const payload = {
    userId: user.id,
    role: user.role,
    department: user.department,
    // Dùng để lọc mặc định danh sách dự án theo chi nhánh cho MANAGER/BOD.
    branch: user.branch,
  }
  // Khách: customerId để lọc dự án của mình; mustChangePassword để chặn cổng khi còn mật khẩu tạm.
  if (user.role === 'CUSTOMER') {
    payload.customerId = user.customerId
    payload.mustChangePassword = user.mustChangePassword
  }

  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' })
  return { token, user: publicUser(user) }
}

// Trả token mới vì token cũ của khách còn mang cờ mustChangePassword.
export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findByPk(userId)
  if (!user) throw new AppError(404, 'User not found', 'USER_NOT_FOUND')
  if (user.status === 'LOCKED') {
    throw new AppError(403, 'Account is locked. Please contact admin.', 'ACCOUNT_LOCKED')
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password)
  if (!isMatch) throw new AppError(400, 'Mật khẩu hiện tại không đúng', 'INVALID_PASSWORD')
  if (currentPassword === newPassword) {
    throw new AppError(400, 'Mật khẩu mới phải khác mật khẩu hiện tại', 'SAME_PASSWORD')
  }

  await user.update({ password: await bcrypt.hash(newPassword, 10), mustChangePassword: false })
  await logActivity(user.id, 'UPDATE', 'USER', user.id, { name: user.fullName, action: 'CHANGE_PASSWORD' })
  return issueSession(user)
}

export const getUserContext = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'fullName', 'email', 'avatarUrl', 'role', 'department', 'branch', 'status', 'customerId', 'mustChangePassword']
  })
  
  if (!user) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND')
  }
  
  return user
}
