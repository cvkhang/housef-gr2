import { Router } from 'express'
import { query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { roleMiddleware } from '../middleware/role.js'
import asyncHandler from '../middleware/async-handler.js'
import * as activityController from '../controllers/activity.controller.js'

const router = Router()
router.use(authMiddleware)

router.get(
  '/',
  roleMiddleware('ADMIN', 'MANAGER', 'BOD'),
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('entityType').optional().isString(),
    query('entityId').optional().isInt().toInt(),
    validate
  ],
  asyncHandler(activityController.getActivities)
)

export default router
