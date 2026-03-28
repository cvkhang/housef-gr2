import { Router } from 'express'
import { body } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as authController from '../controllers/auth.controller.js'

const router = Router()

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Provide a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
    validate,
  ],
  asyncHandler(authController.login)
)

router.post(
  '/logout',
  authMiddleware,
  asyncHandler(authController.logout)
)

router.get(
  '/me',
  authMiddleware,
  asyncHandler(authController.getMe)
)

export default router
