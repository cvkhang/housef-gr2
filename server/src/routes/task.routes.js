import { Router } from 'express'
import { body, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { roleMiddleware } from '../middleware/role.js'
import asyncHandler from '../middleware/async-handler.js'
import * as taskController from '../controllers/task.controller.js'
import evidenceRoutes from './evidence.routes.js'
import reviewRoutes from './review.routes.js'
import commentRoutes from './comment.routes.js'
import attachmentRoutes from './attachment.routes.js'

const router = Router()
router.use(authMiddleware)

router.use('/:taskId/evidences', evidenceRoutes)
router.use('/:taskId/attachments', attachmentRoutes)
router.use('/:taskId/reviews', reviewRoutes)
router.use('/:taskId/comments', commentRoutes)

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('status').optional({ checkFalsy: true }).isIn(['TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE', 'CANCELLED']),
    query('priority').optional({ checkFalsy: true }).custom((value) => {
      if (!value) return true;
      const priorities = value.split(',');
      const valid = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
      if (!priorities.every(p => valid.includes(p))) throw new Error('priority contains invalid values');
      return true;
    }),
    query('projectIds').optional({ checkFalsy: true }).custom((value) => {
      if (!value) return true;
      const ids = value.split(',').map(v => parseInt(v, 10));
      if (ids.some(isNaN)) throw new Error('projectIds must be valid integers');
      return true;
    }),
    validate
  ],
  asyncHandler(taskController.getAllTasks)
)

router.get(
  '/:id',
  asyncHandler(taskController.getTaskById)
)

router.patch(
  '/:id',
  roleMiddleware('ADMIN', 'MANAGER', 'STAFF'),
  [
    body('title').optional().notEmpty(),
    body('description').optional().isString(),
    body('assigneeId').optional({ nullable: true }).isInt().toInt(),
    body('department').optional().isIn(['DESIGN', 'TECHNICAL', 'CONSTRUCTION']),
    body('dueDate').optional({ values: 'null' }).isISO8601(),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    validate
  ],
  asyncHandler(taskController.updateTask)
)

router.patch(
  '/:id/status',
  [
    body('status').isIn(['TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE', 'CANCELLED']),
    validate
  ],
  asyncHandler(taskController.updateTaskStatus)
)

router.delete(
  '/:id',
  roleMiddleware('ADMIN', 'MANAGER'),
  asyncHandler(taskController.deleteTask)
)

export default router
