
import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { validate } from '../middleware/validate.js'
import { uploadMaterialPhoto } from '../middleware/upload.js'
import asyncHandler from '../middleware/async-handler.js'
import { MATERIAL_REQUEST_STATUS } from '../utils/constants.js'
import * as controller from '../controllers/material-request.controller.js'

const router = Router({ mergeParams: true })
const projectId = param('projectId').isInt({ min: 1, max: 2147483647 }).toInt()
const id = param('id').isInt({ min: 1, max: 2147483647 }).toInt()
const paging = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]
const amount = body('amount').custom((value) => ['number', 'string'].includes(typeof value)
  && /^(0|[1-9]\d{0,14})$/.test(String(value)))
const scalarInteger = (field, min, max) => body(field)
  .custom((value) => ['number', 'string'].includes(typeof value)).bail().isInt({ min, max }).toInt()
const revision = scalarInteger('revision', 0, 2147483646)
const note = body('note').isString().bail().trim().isLength({ min: 1, max: 2000 })

router.get('/', [projectId, ...paging, query('status').optional().isIn(Object.values(MATERIAL_REQUEST_STATUS)), validate], asyncHandler(controller.list))
router.get('/items', [projectId, ...paging, validate], asyncHandler(controller.items))
router.get('/:id', [projectId, id, ...paging, validate], asyncHandler(controller.get))
router.post('/', uploadMaterialPhoto.single('photo'), [
  projectId,
  scalarInteger('boqItemId', 1, 2147483647),
  body('name').isString().bail().trim().isLength({ min: 1, max: 200 }),
  body('specification').default('').isString().bail().trim().isLength({ max: 300 }),
  body('quantity').custom((value) => ['number', 'string'].includes(typeof value)
    && /^\d{1,10}(\.\d{1,2})?$/.test(String(value)) && Number(value) > 0),
  body('unit').isString().bail().trim().isLength({ min: 1, max: 20 }),
  body('neededOn').isString().bail().isDate({ format: 'YYYY-MM-DD', strictMode: true }),
  body('note').default('').isString().bail().trim().isLength({ max: 2000 }),
  validate,
], asyncHandler(controller.create))
router.post('/:id/approve', [projectId, id, revision, amount,
  body('note').optional().isString().bail().trim().isLength({ max: 2000 }), validate,
], asyncHandler(controller.review('APPROVE')))
router.post('/:id/reject', [projectId, id, revision, note, validate], asyncHandler(controller.review('REJECT')))
router.patch('/:id/cost', [projectId, id, revision, amount, note, validate], asyncHandler(controller.review('UPDATE_COST')))

export default router
