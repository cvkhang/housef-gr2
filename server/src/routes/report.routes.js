import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as reportController from '../controllers/report.controller.js'

const router = Router()

router.use(authMiddleware)

router.get('/dashboard', asyncHandler(reportController.getDashboardMetrics))
router.get('/kpi', asyncHandler(reportController.getKPIMetrics))
router.get('/kpi/trend', asyncHandler(reportController.getKPITrend))
router.get('/projects', asyncHandler(reportController.getProjectMetrics))
router.get('/burndown/:projectId', asyncHandler(reportController.getBurndown))
router.get('/export', asyncHandler(reportController.exportReport))

export default router
