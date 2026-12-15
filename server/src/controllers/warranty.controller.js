
import { validatedBody } from '../middleware/validate.js'
import * as service from '../services/warranty.service.js'

export const list = async (req, res) => {
  const data = await service.listRequests(req.params.projectId, req.query, req.user)
  res.json({ success: true, data })
}

export const get = async (req, res) => {
  const data = await service.getRequest(req.params.projectId, req.params.id, req.query, req.user)
  res.json({ success: true, data })
}

export const handoverOptions = async (req, res) => {
  const data = await service.listHandoverOptions(req.params.projectId, req.query, req.user)
  res.json({ success: true, data })
}

export const open = async (req, res) => {
  const { acceptanceId } = validatedBody(req)
  const data = await service.openWarranty(req.params.projectId, acceptanceId, req.user)
  res.json({ success: true, data })
}

export const create = async (req, res) => {
  const data = await service.createRequest(req.params.projectId, validatedBody(req), req.file, req.user)
  res.status(201).json({ success: true, data })
}

export const assign = async (req, res) => {
  const data = await service.assignRequest(req.params.projectId, req.params.id, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const reject = async (req, res) => {
  const data = await service.rejectRequest(req.params.projectId, req.params.id, validatedBody(req), req.user)
  res.json({ success: true, data })
}
