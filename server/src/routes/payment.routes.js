
import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { authMiddleware, customerAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import asyncHandler from '../middleware/async-handler.js'
import { PAYMENT_DUE_TYPE } from '../utils/constants.js'
import * as controller from '../controllers/payment.controller.js'

const projectId = param('projectId').isInt({ min: 1, max: 2147483647 }).toInt()
const id = param('id').isInt({ min: 1, max: 2147483647 }).toInt()
const paging = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]

const plan = [
  body('milestones').isArray({ min: 1, max: 20 }).bail().custom((milestones) => milestones.every((row) =>
    row && typeof row === 'object' && !Array.isArray(row)
    && (row.dueType === PAYMENT_DUE_TYPE.ACCEPTANCE
      ? row.acceptanceId != null && row.dueDate == null
      : row.acceptanceId == null && row.dueDate != null))),
  body('milestones.*.title').isString().bail().trim().isLength({ min: 1, max: 200 }),
  body('milestones.*.percentage').custom((value) => ['number', 'string'].includes(typeof value)
    && /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/.test(String(value))
    && Number(value) > 0),
  body('milestones.*.dueType').isIn(Object.values(PAYMENT_DUE_TYPE)),
  body('milestones.*.dueDate').optional({ values: 'null' }).isDate({ format: 'YYYY-MM-DD', strictMode: true }),
  body('milestones.*.acceptanceId').optional({ values: 'null' }).isInt({ min: 1, max: 2147483647 }).toInt(),
  body('milestones.*.isSettlement').isBoolean({ strict: true }),
]
const receipt = [
  body('amount').custom((value) => ['number', 'string'].includes(typeof value) && /^[1-9]\d{0,14}$/.test(String(value))),
  body('receivedOn').isDate({ format: 'YYYY-MM-DD', strictMode: true }),
  body('note').default('').isString().bail().trim().isLength({ max: 2000 }),
  body('requestId').isUUID(4),
]

export const projectPaymentRouter = Router({ mergeParams: true })
projectPaymentRouter.use(authMiddleware)
projectPaymentRouter.get('/', [projectId, validate], asyncHandler(controller.get))
projectPaymentRouter.put('/', [projectId, ...plan, validate], asyncHandler(controller.savePlan))
projectPaymentRouter.get('/:id/receipts', [projectId, id, ...paging, validate], asyncHandler(controller.listPayments))
projectPaymentRouter.post('/:id/receipts', [projectId, id, ...receipt, validate], asyncHandler(controller.record))

export const portalPaymentRouter = Router({ mergeParams: true })
portalPaymentRouter.use(customerAuth)
portalPaymentRouter.get('/', [projectId, validate], asyncHandler(controller.get))
portalPaymentRouter.get('/:id/receipts', [projectId, id, ...paging, validate], asyncHandler(controller.listPayments))
