import { Router } from 'express'
import { body, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { roleMiddleware } from '../middleware/role.js'
import asyncHandler from '../middleware/async-handler.js'
import * as userController from '../controllers/user.controller.js'

const router = Router()

router.use(authMiddleware)

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('role').optional().isIn(['ADMIN', 'MANAGER', 'STAFF', 'BOD']),
    query('status').optional().isIn(['ACTIVE', 'LOCKED']),
    query('branch').optional({ checkFalsy: true }).isIn(['NORTH', 'CENTRAL', 'SOUTH']),
    validate
  ],
  asyncHandler(userController.getUsers)
)

router.post(
  '/',
  roleMiddleware('ADMIN'),
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('phone').optional({ nullable: true }).isString(),
    body('position').optional({ nullable: true }).isString(),
    body('status').optional({ nullable: true }).isIn(['ACTIVE', 'LOCKED']),
    body('role').isIn(['ADMIN', 'MANAGER', 'STAFF', 'BOD']),
    body('department').optional({ nullable: true }).isIn(['DESIGN', 'TECHNICAL', 'CONSTRUCTION']),
    body('branch').optional({ nullable: true }).isIn(['NORTH', 'CENTRAL', 'SOUTH']).withMessage('Chi nhánh không hợp lệ'),
    validate
  ],
  asyncHandler(userController.createUser)
)

router.patch(
  '/:id',
  roleMiddleware('ADMIN'),
  [
    body('email').optional().isEmail(),
    body('fullName').optional().notEmpty(),
    body('phone').optional({ nullable: true }).isString(),
    body('position').optional({ nullable: true }).isString(),
    body('department').optional({ nullable: true }).isIn(['DESIGN', 'TECHNICAL', 'CONSTRUCTION']),
    body('password').optional().isLength({ min: 6 }),
    body('role').optional().isIn(['ADMIN', 'MANAGER', 'STAFF', 'BOD']),
    body('status').optional().isIn(['ACTIVE', 'LOCKED']),
    body('branch').optional({ nullable: true }).isIn(['NORTH', 'CENTRAL', 'SOUTH']).withMessage('Chi nhánh không hợp lệ'),
    validate
  ],
  asyncHandler(userController.updateUser)
)

router.delete('/:id', roleMiddleware('ADMIN'), asyncHandler(userController.deleteUser))

export default router
