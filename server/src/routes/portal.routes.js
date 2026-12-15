import { Router } from 'express'
import { param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { customerAuth } from '../middleware/auth.js'
import asyncHandler from '../middleware/async-handler.js'
import * as portalController from '../controllers/portal.controller.js'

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

export default router
