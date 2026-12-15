
import { validatedBody } from '../middleware/validate.js'
import * as service from '../services/acceptance.service.js'

export const list = async (req, res) => {
  const data = await service.listAcceptances(req.params.projectId, req.query, req.user)
  res.json({ success: true, data })
}

export const get = async (req, res) => {
  const data = await service.getAcceptance(req.params.projectId, req.params.id, req.user)
  res.json({ success: true, data })
}

export const create = async (req, res) => {
  const data = await service.createAcceptance(req.params.projectId, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const update = async (req, res) => {
  const data = await service.updateAcceptance(req.params.projectId, req.params.id, validatedBody(req), req.user)
  res.json({ success: true, data })
}

export const submit = async (req, res) => {
  const data = await service.submitAcceptance(req.params.projectId, req.params.id, req.user)
  res.json({ success: true, data })
}

export const decide = (confirmed) => async (req, res) => {
  const data = await service.decideAcceptance(req.params.projectId, req.params.id, confirmed, validatedBody(req), req.user)
  res.json({ success: true, data })
}

export const download = async (req, res) => {
  const pdf = await service.getAcceptancePdf(req.params.projectId, req.params.id, req.user)
  res.attachment('bien-ban-nghiem-thu-NT-' + req.params.id + '.pdf').send(pdf)
}
