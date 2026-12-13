import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'
import AppError from '../utils/app-error.js'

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

  const secret = process.env.JWT_SECRET
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d'

  const payload = {
    userId: user.id,
    role: user.role,
    department: user.department,
    // Dùng để lọc mặc định danh sách dự án theo chi nhánh cho MANAGER/BOD.
    branch: user.branch,
  }

  const token = jwt.sign(payload, secret, { expiresIn })

  return {
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      department: user.department,
      branch: user.branch,
      avatarUrl: user.avatarUrl,
    }
  }
}

export const getUserContext = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'fullName', 'email', 'avatarUrl', 'role', 'department', 'branch', 'status']
  })
  
  if (!user) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND')
  }
  
  return user
}
