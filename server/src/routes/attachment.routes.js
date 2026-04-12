import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import asyncHandler from '../middleware/async-handler.js'
import * as attachmentController from '../controllers/attachment.controller.js'

const router = Router({ mergeParams: true })

router.use(authMiddleware)

router.post(
  '/',
  upload.array('files', 10),
  asyncHandler(attachmentController.uploadAttachment)
)

router.delete(
  '/:id',
  asyncHandler(attachmentController.deleteAttachment)
)

export default router
