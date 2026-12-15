import { validatedBody } from '../middleware/validate.js'
import { getChangeOrderPdf } from '../services/change-order-pdf.service.js'
import * as designService from '../services/design.service.js'
import * as portalService from '../services/portal.service.js'

export const listProjects = async (req, res) => {
  const data = await portalService.listProjects(req.user)
  res.status(200).json({ success: true, data })
}

export const getProject = async (req, res) => {
  const data = await portalService.getProject(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const listTasks = async (req, res) => {
  const { page, limit } = req.query
  const data = await portalService.listTasks(req.params.id, req.user, { page, limit })
  res.status(200).json({ success: true, data })
}

export const listPhotos = async (req, res) => {
  const { page, limit } = req.query
  const data = await portalService.listPhotos(req.params.id, req.user, { page, limit })
  res.status(200).json({ success: true, data })
}

export const listChangeOrders = async (req, res) => {
  const { page, limit } = req.query
  const data = await portalService.listChangeOrders(req.params.id, req.user, { page, limit })
  res.status(200).json({ success: true, data })
}

export const getChangeOrder = async (req, res) => {
  const data = await portalService.getChangeOrder(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const approveChangeOrder = async (req, res) => {
  const data = await portalService.decideChangeOrder(req.params.id, true, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const rejectChangeOrder = async (req, res) => {
  const data = await portalService.decideChangeOrder(req.params.id, false, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const downloadChangeOrderPdf = async (req, res) => {
  const { buffer, filename } = await getChangeOrderPdf(req.params.id, req.user)
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  res.status(200).send(buffer)
}

export const listDesigns = async (req, res) => {
  const { page, limit } = req.query
  const data = await designService.listDesignsForCustomer(req.params.id, { page, limit }, req.user)
  res.status(200).json({ success: true, data })
}

export const getDesign = async (req, res) => {
  const data = await designService.getDesignForCustomer(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const approveDesignVersion = async (req, res) => {
  const data = await designService.decideAsCustomer(req.params.id, true, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const requestDesignChanges = async (req, res) => {
  const data = await designService.decideAsCustomer(req.params.id, false, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}
