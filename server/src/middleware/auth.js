import jwt from 'jsonwebtoken'
import AppError from '../utils/app-error.js'

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'Please provide a valid bearer token', 'UNAUTHORIZED'))
  }

  const token = authHeader.split(' ')[1]
  const secret = process.env.JWT_SECRET

  try {
    const payload = jwt.verify(token, secret)
    req.user = payload 
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError(401, 'Token expired', 'TOKEN_EXPIRED'))
    }
    return next(new AppError(401, 'Invalid token', 'UNAUTHORIZED'))
  }
}
