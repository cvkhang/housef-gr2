import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as contractController from '../controllers/contract.controller.js'
import { contractChangeOrderRouter } from './change-order.routes.js'

// Quyền theo dự án (xem, sửa, ký) kiểm tra trong contract.service.js qua utils/project-auth.js.

const idParam = (name = 'id') => param(name).isInt({ min: 1 }).toInt()

const contractFields = (isUpdate) => [
  (isUpdate ? body('code').optional() : body('code'))
    .trim()
    .notEmpty().withMessage('Nhập số hợp đồng')
    .isLength({ max: 50 }).withMessage('Số hợp đồng tối đa 50 ký tự'),
  body('notes').optional({ values: 'null' }).isString(),
]

const itemFields = (isUpdate) => {
  const required = (field) => (isUpdate ? body(field).optional() : body(field))
  return [
    body('groupName').optional({ values: 'null' }).trim().isLength({ max: 100 }).withMessage('Tên nhóm tối đa 100 ký tự'),
    required('name').trim().notEmpty().withMessage('Nhập tên hạng mục').isLength({ max: 300 }),
    required('unit').trim().notEmpty().withMessage('Nhập đơn vị tính, ví dụ m², md, bộ').isLength({ max: 20 }),
    required('quantity')
      .isDecimal({ decimal_digits: '0,2' }).withMessage('Khối lượng là số, tối đa 2 chữ số thập phân')
      .custom((v) => Number(v) > 0).withMessage('Khối lượng phải lớn hơn 0'),
    required('unitPrice').isInt({ min: 0, max: 999999999999 }).withMessage('Đơn giá là số nguyên đồng, không âm'),
    body('notes').optional({ values: 'null' }).isString(),
  ]
}

// /api/v1/projects/:projectId/contract
export const projectContractRouter = Router({ mergeParams: true })
projectContractRouter.use(authMiddleware)
projectContractRouter.get('/', [idParam('projectId'), validate], asyncHandler(contractController.getProjectContract))
projectContractRouter.post(
  '/',
  [idParam('projectId'), ...contractFields(false), validate],
  asyncHandler(contractController.createContract)
)

// /api/v1/contracts
export const contractRouter = Router()
contractRouter.use(authMiddleware)
contractRouter.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().trim().isLength({ max: 100 }),
    query('status').optional().isIn(['DRAFT', 'SIGNED']),
    validate,
  ],
  asyncHandler(contractController.listContracts)
)
contractRouter.use('/:id/change-orders', contractChangeOrderRouter)
contractRouter.patch('/:id', [idParam(), ...contractFields(true), validate], asyncHandler(contractController.updateContract))
contractRouter.delete('/:id', [idParam(), validate], asyncHandler(contractController.deleteContract))
contractRouter.post(
  '/:id/sign',
  [idParam(), body('signedDate').isISO8601({ strict: true }).withMessage('Chọn ngày ký hợp đồng'), validate],
  asyncHandler(contractController.signContract)
)
contractRouter.post('/:id/items', [idParam(), ...itemFields(false), validate], asyncHandler(contractController.addItem))

// /api/v1/boq-items
export const boqItemRouter = Router()
boqItemRouter.use(authMiddleware)
boqItemRouter.patch('/:id', [idParam(), ...itemFields(true), validate], asyncHandler(contractController.updateItem))
boqItemRouter.delete('/:id', [idParam(), validate], asyncHandler(contractController.deleteItem))
