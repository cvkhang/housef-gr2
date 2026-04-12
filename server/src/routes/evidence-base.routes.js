import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as evidenceController from '../controllers/evidence.controller.js'

const router = Router()
router.use(authMiddleware)

router.delete('/:id', asyncHandler(evidenceController.deleteEvidence))

export default router
