import { Router } from 'express'
import { body, param } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as evidenceController from '../controllers/evidence.controller.js'

const router = Router()
router.use(authMiddleware)

router.patch(
  '/:id/visibility',
  [param('id').isInt({ min: 1 }).toInt(), body('hiddenFromCustomer').isBoolean().toBoolean(), validate],
  asyncHandler(evidenceController.setCustomerVisibility)
)

router.delete('/:id', asyncHandler(evidenceController.deleteEvidence))

export default router
