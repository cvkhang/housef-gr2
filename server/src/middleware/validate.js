import { validationResult } from 'express-validator'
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
