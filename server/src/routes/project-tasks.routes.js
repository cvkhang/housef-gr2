import { Router } from 'express'
import { body, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { roleMiddleware } from '../middleware/role.js'
import asyncHandler from '../middleware/async-handler.js'
import * as taskController from '../controllers/task.controller.js'

const router = Router({ mergeParams: true })

router.use(authMiddleware)

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('status').optional().isIn(['TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE', 'CANCELLED']),
    query('assigneeId').optional().isInt().toInt(),
    query('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    validate
  ],
  asyncHandler(taskController.getProjectTasks)
)

router.post(
  '/',
  roleMiddleware('ADMIN', 'MANAGER'),
  [
    body('title').notEmpty().withMessage('Task title is required'),
    body('description').optional().isString(),
    body('assigneeId').optional({ nullable: true }).isInt().toInt(),
    body('department').optional().isIn(['DESIGN', 'TECHNICAL', 'CONSTRUCTION']),
    body('dueDate').optional().isISO8601(),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE', 'CANCELLED']),
    validate
  ],
  asyncHandler(taskController.createTask)
)

export default router
