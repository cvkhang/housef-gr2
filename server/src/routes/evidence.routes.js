import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import asyncHandler from '../middleware/async-handler.js'
import * as evidenceController from '../controllers/evidence.controller.js'

const router = Router({ mergeParams: true })

router.use(authMiddleware)

router.post(
  '/',
  upload.array('files', 10),
  asyncHandler(evidenceController.uploadEvidence)
)

export default router
