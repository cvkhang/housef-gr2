import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { authMiddleware } from '../middleware/auth.js'
import { upload, uploadDrawing } from '../middleware/upload.js'
import asyncHandler from '../middleware/async-handler.js'
import * as designController from '../controllers/design.controller.js'

// Quyền theo dự án (xem, tải bản vẽ, ghi nhận thay khách) kiểm tra trong design.service.js.

const idParam = param('id').isInt({ min: 1 }).toInt()
const versionNote = body('note').optional({ values: 'falsy' }).isString().trim().isLength({ max: 2000 })

// /api/v1/projects/:projectId/designs
export const projectDesignRouter = Router({ mergeParams: true })
projectDesignRouter.use(authMiddleware)
projectDesignRouter.get(
  '/',
  [
    param('projectId').isInt({ min: 1 }).toInt(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    validate,
  ],
  asyncHandler(designController.listDesigns)
)
projectDesignRouter.post(
  '/',
  uploadDrawing.single('file'),
  [
    param('projectId').isInt({ min: 1 }).toInt(),
    body('title').trim().notEmpty().withMessage('Nhập tên bản vẽ, ví dụ Mặt bằng tầng 1').isLength({ max: 200 }),
    body('description').optional({ values: 'falsy' }).isString().trim(),
    versionNote,
    validate,
  ],
  asyncHandler(designController.createDesign)
)

// /api/v1/designs
export const designRouter = Router()
designRouter.use(authMiddleware)
designRouter.get('/:id', [idParam, validate], asyncHandler(designController.getDesign))
designRouter.post(
  '/:id/versions',
  uploadDrawing.single('file'),
  [idParam, versionNote, validate],
  asyncHandler(designController.uploadVersion)
)

// /api/v1/design-versions: Trưởng/Phó ghi nhận thay khách (QĐ-21), kèm ảnh bằng chứng tuỳ chọn.
const onBehalfFields = [
  idParam,
  body('note').trim().notEmpty().withMessage('Ghi rõ khách trả lời bằng cách nào: Zalo, ký giấy, gọi điện…').isLength({ max: 2000 }),
  validate,
]
export const designVersionRouter = Router()
designVersionRouter.use(authMiddleware)
designVersionRouter.post('/:id/approve', upload.single('evidence'), onBehalfFields, asyncHandler(designController.approveOnBehalf))
designVersionRouter.post('/:id/request-changes', upload.single('evidence'), onBehalfFields, asyncHandler(designController.requestChangesOnBehalf))
