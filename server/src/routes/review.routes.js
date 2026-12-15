import { Router } from 'express'
import { body } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { roleMiddleware } from '../middleware/role.js'
import asyncHandler from '../middleware/async-handler.js'
import * as reviewController from '../controllers/review.controller.js'

const router = Router({ mergeParams: true })

router.use(authMiddleware)

router.post(
  '/',
  roleMiddleware('ADMIN', 'MANAGER', 'STAFF'),
  [
    body('verdict').isIn(['APPROVED', 'REJECTED']),
    body('qualityScore').optional({ nullable: true }).isInt({ min: 1, max: 5 }).toInt(),
    body('evidenceScore').optional({ nullable: true }).isInt({ min: 1, max: 5 }).toInt(),
    body('comment').optional().isString(),
    validate
  ],
  asyncHandler(reviewController.createReview)
)

export default router
