
import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { uploadProjectPhoto } from '../middleware/upload.js'
import asyncHandler from '../middleware/async-handler.js'
import * as controller from '../controllers/warranty.controller.js'

const projectId = param('projectId').isInt({ min: 1, max: 2147483647 }).toInt()
const id = param('id').isInt({ min: 1, max: 2147483647 }).toInt()
const positiveId = (field) => body(field)
  .custom((value) => ['number', 'string'].includes(typeof value)).bail().isInt({ min: 1, max: 2147483647 }).toInt()
const text = (field, max) => body(field).isString().bail().trim().isLength({ min: 1, max })
const paging = [
  query('page').optional().isInt({ min: 1, max: 2147483647 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]

export const projectWarrantyRouter = Router({ mergeParams: true })
projectWarrantyRouter.get('/', [projectId, ...paging, validate], asyncHandler(controller.list))
projectWarrantyRouter.get('/handover-options', [projectId, ...paging, validate], asyncHandler(controller.handoverOptions))
projectWarrantyRouter.post('/handover', [projectId, positiveId('acceptanceId'), validate], asyncHandler(controller.open))
projectWarrantyRouter.get('/:id', [projectId, id, ...paging, validate], asyncHandler(controller.get))
projectWarrantyRouter.post('/:id/assign', [
  projectId, id, positiveId('assigneeId'), body('dueDate').isString().bail().isDate({ format: 'YYYY-MM-DD', strictMode: true }), validate,
], asyncHandler(controller.assign))
projectWarrantyRouter.post('/:id/reject', [projectId, id, text('note', 2000), validate], asyncHandler(controller.reject))

export const portalWarrantyRouter = Router({ mergeParams: true })
portalWarrantyRouter.get('/', [projectId, ...paging, validate], asyncHandler(controller.list))
portalWarrantyRouter.get('/:id', [projectId, id, ...paging, validate], asyncHandler(controller.get))
portalWarrantyRouter.post('/', uploadProjectPhoto.single('photo'), [
  projectId, text('title', 200), text('location', 200), text('description', 4000), validate,
], asyncHandler(controller.create))
