import { matchedData, validationResult } from 'express-validator'
import AppError from '../utils/app-error.js'

export const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const details = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }))
    
    const err = new AppError(400, 'Invalid request data', 'VALIDATION_ERROR')
    err.details = details
    return next(err)
  }
  next()
}

// Chỉ lấy các trường trong body đã được khai báo ở validator của route (giữ cả giá trị null).
// Dùng thay cho req.body khi tạo/sửa bản ghi để client không gán được trường ngoài ý muốn
// (projectId, rejectionCount, deletedAt...).
export const validatedBody = (req) =>
  Object.fromEntries(
    Object.entries(matchedData(req, { locations: ['body'], includeOptionals: true }))
      .filter(([, value]) => value !== undefined)
  )
