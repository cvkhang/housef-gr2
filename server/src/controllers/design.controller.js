import { validatedBody } from '../middleware/validate.js'
import AppError from '../utils/app-error.js'
import * as designService from '../services/design.service.js'

const requireFile = (req) => {
  if (!req.file) throw new AppError(400, 'Chọn tệp bản thiết kế', 'FILE_REQUIRED')
  return req.file
}

export const listDesigns = async (req, res) => {
  const { page, limit } = req.query
  const data = await designService.listDesigns(req.params.projectId, { page, limit }, req.user)
  res.status(200).json({ success: true, data })
}

export const createDesign = async (req, res) => {
  const data = await designService.createDesign(req.params.projectId, validatedBody(req), requireFile(req), req.user)
  res.status(201).json({ success: true, data })
}

export const getDesign = async (req, res) => {
  const data = await designService.getDesign(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const uploadVersion = async (req, res) => {
  const data = await designService.uploadVersion(req.params.id, validatedBody(req), requireFile(req), req.user)
  res.status(201).json({ success: true, data })
}

export const approveOnBehalf = async (req, res) => {
  const data = await designService.decideOnBehalf(req.params.id, true, validatedBody(req), req.file, req.user)
  res.status(200).json({ success: true, data })
}

export const requestChangesOnBehalf = async (req, res) => {
  const data = await designService.decideOnBehalf(req.params.id, false, validatedBody(req), req.file, req.user)
  res.status(200).json({ success: true, data })
}
