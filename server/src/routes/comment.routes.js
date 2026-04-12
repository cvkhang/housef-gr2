import { Router } from 'express'
import { body, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as commentController from '../controllers/comment.controller.js'

const router = Router({ mergeParams: true })

router.use(authMiddleware)

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    validate
  ],
  asyncHandler(commentController.getTaskComments)
)

router.post(
  '/',
  [
    body('content').notEmpty().withMessage('Comment content is required'),
    validate
  ],
  asyncHandler(commentController.createComment)
)

export default router
