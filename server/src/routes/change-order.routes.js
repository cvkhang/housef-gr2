import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import asyncHandler from '../middleware/async-handler.js'
import * as changeOrderController from '../controllers/change-order.controller.js'

// Quyền theo dự án (xem, lập phiếu, ghi nhận thay khách) kiểm tra trong change-order.service.js.

const idParam = param('id').isInt({ min: 1 }).toInt()

const orderFields = (isUpdate) => [
  (isUpdate ? body('title').optional() : body('title'))
    .trim()
    .notEmpty().withMessage('Nhập tiêu đề phiếu, ví dụ Đổi mặt đá bếp sang thạch anh trắng')
    .isLength({ max: 200 }),
  body('reason').optional({ values: 'null' }).isString(),
  (isUpdate ? body('items').optional() : body('items'))
    .isArray({ min: 1, max: 100 }).withMessage('Phiếu cần từ 1 đến 100 dòng phát sinh'),
  body('items.*.boqItemId').optional({ values: 'null' }).isInt({ min: 1 }).toInt(),
  body('items.*.groupName').optional({ values: 'null' }).trim().isLength({ max: 100 }),
  body('items.*.name').trim().notEmpty().withMessage('Nhập tên hạng mục').isLength({ max: 300 }),
  body('items.*.unit').trim().notEmpty().withMessage('Nhập đơn vị tính').isLength({ max: 20 }),
  body('items.*.quantity')
    .isDecimal({ decimal_digits: '0,2' }).withMessage('Khối lượng là số, tối đa 2 chữ số thập phân; số âm là cắt giảm')
    .custom((v) => Number(v) !== 0).withMessage('Khối lượng phải khác 0'),
  body('items.*.unitPrice').isInt({ min: 0, max: 999999999999 }).withMessage('Đơn giá là số nguyên đồng, không âm'),
]

// Ghi nhận quyết định của khách: gửi dạng multipart để kèm ảnh/bản scan (tuỳ chọn).
const decisionFields = [
  idParam,
  body('note').trim().notEmpty().withMessage('Ghi rõ khách trả lời bằng cách nào: Zalo, ký giấy, gọi điện…').isLength({ max: 2000 }),
]

// /api/v1/contracts/:id/change-orders
export const contractChangeOrderRouter = Router({ mergeParams: true })
contractChangeOrderRouter.use(authMiddleware)
contractChangeOrderRouter.get(
  '/',
  [
    idParam,
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    validate,
  ],
  asyncHandler(changeOrderController.listChangeOrders)
)
contractChangeOrderRouter.post('/', [idParam, ...orderFields(false), validate], asyncHandler(changeOrderController.createChangeOrder))

// /api/v1/change-orders
const router = Router()
router.use(authMiddleware)
router.get('/:id', [idParam, validate], asyncHandler(changeOrderController.getChangeOrder))
router.get('/:id/pdf', [idParam, validate], asyncHandler(changeOrderController.downloadChangeOrderPdf))
router.patch('/:id', [idParam, ...orderFields(true), validate], asyncHandler(changeOrderController.updateChangeOrder))
router.post('/:id/submit', [idParam, validate], asyncHandler(changeOrderController.submitChangeOrder))
router.post(
  '/:id/cancel',
  [idParam, body('note').optional({ values: 'null' }).trim().isLength({ max: 2000 }), validate],
  asyncHandler(changeOrderController.cancelChangeOrder)
)
router.post('/:id/approve', upload.single('evidence'), [...decisionFields, validate], asyncHandler(changeOrderController.approveChangeOrder))
router.post('/:id/reject', upload.single('evidence'), [...decisionFields, validate], asyncHandler(changeOrderController.rejectChangeOrder))

export default router
