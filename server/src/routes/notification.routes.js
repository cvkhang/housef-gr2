import { Router } from 'express'
import { query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as notificationController from '../controllers/notification.controller.js'

const router = Router()
router.use(authMiddleware)

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('isRead').optional().isBoolean(),
    validate
  ],
  asyncHandler(notificationController.getNotifications)
)

router.patch(
  '/read-all',
  asyncHandler(notificationController.markAllAsRead)
)

router.patch(
  '/:id/read',
  asyncHandler(notificationController.markAsRead)
)

export default router
