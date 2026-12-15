import jwt from 'jsonwebtoken'
import AppError from '../utils/app-error.js'

const readToken = (req) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'Please provide a valid bearer token', 'UNAUTHORIZED')
  }

  try {
    return jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET)
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError(401, 'Token expired', 'TOKEN_EXPIRED')
    }
    throw new AppError(401, 'Invalid token', 'UNAUTHORIZED')
  }
}

// Mặc định cho mọi API nội bộ: khách hàng (CUSTOMER) bị chặn ngay ở đây, nên route nội bộ
// mới thêm sau này không thể vô tình mở cho khách. Khách chỉ dùng /portal và vài route
// dùng chung khai báo bằng anyRoleAuth.
export const authMiddleware = (req, res, next) => {
  try {
    req.user = readToken(req)
  } catch (error) {
    return next(error)
  }
  if (req.user.role === 'CUSTOMER') {
    return next(new AppError(403, 'Tài khoản khách hàng không dùng được chức năng này', 'FORBIDDEN'))
  }
  next()
}

// Cho mọi vai trò kể cả khách: hồ sơ, đăng xuất, đổi mật khẩu, thông báo.
export const anyRoleAuth = (req, res, next) => {
  try {
    req.user = readToken(req)
  } catch (error) {
    return next(error)
  }
  next()
}

// Cổng khách hàng: chỉ CUSTOMER, và phải đổi mật khẩu tạm trước.
export const customerAuth = (req, res, next) => {
  try {
    req.user = readToken(req)
  } catch (error) {
    return next(error)
  }
  if (req.user.role !== 'CUSTOMER') {
    return next(new AppError(403, 'Chỉ tài khoản khách hàng dùng được cổng này', 'FORBIDDEN'))
  }
  if (req.user.mustChangePassword) {
    return next(new AppError(403, 'Vui lòng đổi mật khẩu tạm trước khi tiếp tục', 'PASSWORD_CHANGE_REQUIRED'))
  }
  next()
}
