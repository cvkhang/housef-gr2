import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { customerAuth } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as portalController from '../controllers/portal.controller.js'
import { portalAcceptanceRouter } from './acceptance.routes.js'
import { portalPaymentRouter } from './payment.routes.js'
import { portalWarrantyRouter } from './warranty.routes.js'

// Cổng khách hàng: chỉ tài khoản CUSTOMER đã đổi mật khẩu tạm.
// Quyền theo dự án kiểm trong service bằng assertCustomerOwnsProject.
const router = Router()
router.use(customerAuth)

const idParam = param('id').isInt({ min: 1 }).toInt()
const paging = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]

router.get('/projects', asyncHandler(portalController.listProjects))
router.get('/projects/:id', [idParam, validate], asyncHandler(portalController.getProject))
router.get('/projects/:id/tasks', [idParam, ...paging, validate], asyncHandler(portalController.listTasks))
router.get('/projects/:id/photos', [idParam, ...paging, validate], asyncHandler(portalController.listPhotos))

router.get('/projects/:id/change-orders', [idParam, ...paging, validate], asyncHandler(portalController.listChangeOrders))
router.get('/change-orders/:id', [idParam, validate], asyncHandler(portalController.getChangeOrder))
router.get('/change-orders/:id/pdf', [idParam, validate], asyncHandler(portalController.downloadChangeOrderPdf))
router.post(
  '/change-orders/:id/approve',
  [idParam, body('note').optional({ values: 'falsy' }).isString().trim().isLength({ max: 1000 }), validate],
  asyncHandler(portalController.approveChangeOrder),
)
router.post(
  '/change-orders/:id/reject',
  [
    idParam,
    body('note').isString().trim().notEmpty().withMessage('Cho HouseF biết lý do để điều chỉnh phiếu').isLength({ max: 1000 }),
    validate,
  ],
  asyncHandler(portalController.rejectChangeOrder),
)

router.get('/projects/:id/designs', [idParam, ...paging, validate], asyncHandler(portalController.listDesigns))
router.get('/designs/:id', [idParam, validate], asyncHandler(portalController.getDesign))
router.post(
  '/design-versions/:id/approve',
  [idParam, body('note').optional({ values: 'falsy' }).isString().trim().isLength({ max: 1000 }), validate],
  asyncHandler(portalController.approveDesignVersion),
)
router.post(
  '/design-versions/:id/request-changes',
  [
    idParam,
    body('note').isString().trim().notEmpty().withMessage('Ghi rõ bạn muốn sửa gì để HouseF chỉnh bản vẽ').isLength({ max: 2000 }),
    validate,
  ],
  asyncHandler(portalController.requestDesignChanges),
)

router.use('/projects/:projectId/acceptances', portalAcceptanceRouter)
router.use('/projects/:projectId/payments', portalPaymentRouter)
router.use('/projects/:projectId/warranty', portalWarrantyRouter)

export default router
