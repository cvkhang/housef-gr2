import { Router } from 'express'
import { body, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { roleMiddleware } from '../middleware/role.js'
import asyncHandler from '../middleware/async-handler.js'
import * as projectController from '../controllers/project.controller.js'
import projectTasksRoutes from './project-tasks.routes.js'
import { projectContractRouter } from './contract.routes.js'
import { projectDesignRouter } from './design.routes.js'
import { projectAcceptanceRouter } from './acceptance.routes.js'
import { projectPaymentRouter } from './payment.routes.js'
import projectMaterialRouter from './material-request.routes.js'
import { projectWarrantyRouter } from './warranty.routes.js'

const router = Router()

router.use(authMiddleware)
router.use('/:projectId/tasks', projectTasksRoutes)
router.use('/:projectId/contract', projectContractRouter)
router.use('/:projectId/designs', projectDesignRouter)
router.use('/:projectId/acceptances', projectAcceptanceRouter)
router.use('/:projectId/payments', projectPaymentRouter)
router.use('/:projectId/materials', projectMaterialRouter)
router.use('/:projectId/warranty', projectWarrantyRouter)

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('status').optional({ checkFalsy: true }).isIn(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
    query('branch').optional({ checkFalsy: true }).isIn(['ALL', 'NORTH', 'CENTRAL', 'SOUTH']),
    validate
  ],
  asyncHandler(projectController.getProjects)
)

router.post(
  '/',
  roleMiddleware('ADMIN', 'MANAGER'),
  [
    body('name').notEmpty().withMessage('Tên dự án là bắt buộc'),
    body('branch').notEmpty().isIn(['NORTH', 'CENTRAL', 'SOUTH']).withMessage('Chi nhánh là bắt buộc (NORTH | CENTRAL | SOUTH)'),
    body('description').optional().isString(),
    body('customerId').optional({ values: 'null' }).isInt({ min: 1 }).toInt().withMessage('Khách hàng không hợp lệ'),
    body('address').optional().isString(),
    body('projectType').optional().isIn(['RESIDENTIAL', 'COMMERCIAL', 'OFFICE', 'OTHER']),
    body('budget').optional().isDecimal().withMessage('Ngân sách phải là số'),
    body('notes').optional().isString(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    validate
  ],
  asyncHandler(projectController.createProject)
)

router.get('/:id', asyncHandler(projectController.getProjectById))

router.patch(
  '/:id',
  roleMiddleware('ADMIN', 'MANAGER'),
  [
    body('name').optional().notEmpty(),
    body('branch').optional().isIn(['NORTH', 'CENTRAL', 'SOUTH']).withMessage('Chi nhánh không hợp lệ'),
    body('description').optional().isString(),
    body('customerId').optional({ values: 'null' }).isInt({ min: 1 }).toInt().withMessage('Khách hàng không hợp lệ'),
    body('address').optional().isString(),
    body('projectType').optional().isIn(['RESIDENTIAL', 'COMMERCIAL', 'OFFICE', 'OTHER']),
    body('budget').optional().isDecimal(),
    body('notes').optional().isString(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    validate
  ],
  asyncHandler(projectController.updateProject)
)

router.delete(
  '/:id',
  roleMiddleware('ADMIN', 'MANAGER'),
  asyncHandler(projectController.deleteProject)
)

router.patch(
  '/:id/status',
  roleMiddleware('ADMIN', 'MANAGER'),
  [
    body('status').isIn(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
    validate
  ],
  asyncHandler(projectController.updateProjectStatus)
)

router.post(
  '/:id/members',
  roleMiddleware('ADMIN', 'MANAGER'),
  [
    body('userId').isInt().toInt().withMessage('userId là bắt buộc'),
    body('roleInProject').optional().isIn(['LEAD', 'DEPUTY', 'SUPERVISOR', 'DESIGNER', 'WORKER']),
    validate
  ],
  asyncHandler(projectController.addMember)
)

router.patch(
  '/:id/members/:userId/role',
  roleMiddleware('ADMIN', 'MANAGER'),
  [
    body('roleInProject').isIn(['LEAD', 'DEPUTY', 'SUPERVISOR', 'DESIGNER', 'WORKER'])
      .withMessage('Vai trò không hợp lệ'),
    validate
  ],
  asyncHandler(projectController.updateMemberRole)
)

router.delete(
  '/:id/members/:userId',
  roleMiddleware('ADMIN', 'MANAGER'),
  asyncHandler(projectController.removeMember)
)

export default router
