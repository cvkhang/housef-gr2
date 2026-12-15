import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { body } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { anyRoleAuth } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as authController from '../controllers/auth.controller.js'

const router = Router()

// Chống dò mật khẩu: tối đa 20 lần đăng nhập mỗi 15 phút cho một IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'TOO_MANY_REQUESTS', message: 'Đăng nhập sai quá nhiều lần, vui lòng thử lại sau 15 phút.' },
  },
})

router.post(
  '/login',
  loginLimiter,
  [
    body('email').isEmail().withMessage('Provide a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
    validate,
  ],
  asyncHandler(authController.login)
)

router.post(
  '/logout',
  anyRoleAuth,
  asyncHandler(authController.logout)
)

router.get(
  '/me',
  anyRoleAuth,
  asyncHandler(authController.getMe)
)

router.post(
  '/change-password',
  anyRoleAuth,
  // Cùng giới hạn với đăng nhập: chặn dò mật khẩu hiện tại bằng token bị lộ.
  loginLimiter,
  [
    body('currentPassword').isString().notEmpty().withMessage('Nhập mật khẩu hiện tại'),
    body('newPassword').isString().isLength({ min: 8, max: 72 }).withMessage('Mật khẩu mới từ 8 đến 72 ký tự'),
    validate,
  ],
  asyncHandler(authController.changePassword)
)

export default router
