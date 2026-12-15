
import { validatedBody } from '../middleware/validate.js'
import * as service from '../services/material-request.service.js'

export const list = async (req, res) => {
  const data = await service.listRequests(req.params.projectId, req.query, req.user)
  res.json({ success: true, data })
}

export const items = async (req, res) => {
  const data = await service.listItems(req.params.projectId, req.query, req.user)
  res.json({ success: true, data })
}

export const get = async (req, res) => {
  const data = await service.getRequest(req.params.projectId, req.params.id, req.query, req.user)
  res.json({ success: true, data })
}

export const create = async (req, res) => {
  const data = await service.createRequest(req.params.projectId, validatedBody(req), req.file, req.user)
  res.status(201).json({ success: true, data })
}

export const review = (action) => async (req, res) => {
  const data = await service.reviewRequest(req.params.projectId, req.params.id, action, validatedBody(req), req.user)
  res.json({ success: true, data })
}
