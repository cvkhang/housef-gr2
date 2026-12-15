import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { roleMiddleware } from '../middleware/role.js'
import asyncHandler from '../middleware/async-handler.js'
import * as customerController from '../controllers/customer.controller.js'

const router = Router()

// Danh sách khách có CCCD/MST nên chỉ cấp quản lý được xem; nhân viên thấy tên, SĐT khách qua dự án.
router.use(authMiddleware, roleMiddleware('ADMIN', 'MANAGER', 'BOD'))

const customerFields = (isUpdate) => [
  (isUpdate ? body('name').optional() : body('name'))
    .trim()
    .notEmpty().withMessage('Tên khách hàng là bắt buộc')
    .isLength({ max: 200 }).withMessage('Tên khách hàng tối đa 200 ký tự'),
  body('phone').optional({ values: 'null' }).trim().matches(/^[0-9+ .-]{8,20}$/).withMessage('Số điện thoại không hợp lệ'),
  body('email').optional({ values: 'null' }).trim().isEmail().withMessage('Email không hợp lệ'),
  body('address').optional({ values: 'null' }).isString(),
  body('idNumber').optional({ values: 'null' }).trim().isLength({ max: 20 }).withMessage('Số CCCD/MST tối đa 20 ký tự'),
  body('notes').optional({ values: 'null' }).isString(),
]

const idParam = param('id').isInt({ min: 1 }).toInt()

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().isString().trim(),
    validate,
  ],
  asyncHandler(customerController.getCustomers)
)

router.get('/:id', [idParam, validate], asyncHandler(customerController.getCustomerById))

router.post(
  '/',
  roleMiddleware('ADMIN', 'MANAGER'),
  [...customerFields(false), validate],
  asyncHandler(customerController.createCustomer)
)

router.patch(
  '/:id',
  roleMiddleware('ADMIN', 'MANAGER'),
  [idParam, ...customerFields(true), validate],
  asyncHandler(customerController.updateCustomer)
)

router.delete(
  '/:id',
  roleMiddleware('ADMIN', 'MANAGER'),
  [idParam, validate],
  asyncHandler(customerController.deleteCustomer)
)

// Tài khoản cổng khách hàng: cấp quản lý tạo, cấp lại mật khẩu tạm, khoá/mở khoá.
router.post(
  '/:id/account',
  roleMiddleware('ADMIN', 'MANAGER'),
  [idParam, body('email').trim().isEmail().withMessage('Email không hợp lệ'), validate],
  asyncHandler(customerController.createAccount)
)

router.post(
  '/:id/account/reset-password',
  roleMiddleware('ADMIN', 'MANAGER'),
  [idParam, validate],
  asyncHandler(customerController.resetAccountPassword)
)

router.patch(
  '/:id/account',
  roleMiddleware('ADMIN', 'MANAGER'),
  [idParam, body('status').isIn(['ACTIVE', 'LOCKED']).withMessage('Trạng thái không hợp lệ'), validate],
  asyncHandler(customerController.setAccountStatus)
)

export default router
