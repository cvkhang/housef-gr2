import { validatedBody } from '../middleware/validate.js'
import * as changeOrderService from '../services/change-order.service.js'
import { getChangeOrderPdf } from '../services/change-order-pdf.service.js'

export const listChangeOrders = async (req, res) => {
  const { page, limit } = req.query
  const data = await changeOrderService.listChangeOrders(req.params.id, { page, limit }, req.user)
  res.status(200).json({ success: true, data })
}

export const createChangeOrder = async (req, res) => {
  const data = await changeOrderService.createChangeOrder(req.params.id, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const getChangeOrder = async (req, res) => {
  const data = await changeOrderService.getChangeOrder(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const updateChangeOrder = async (req, res) => {
  const data = await changeOrderService.updateChangeOrder(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const submitChangeOrder = async (req, res) => {
  const data = await changeOrderService.submitChangeOrder(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const cancelChangeOrder = async (req, res) => {
  const data = await changeOrderService.cancelChangeOrder(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const approveChangeOrder = async (req, res) => {
  const data = await changeOrderService.approveChangeOrder(req.params.id, validatedBody(req), req.file, req.user)
  res.status(200).json({ success: true, data })
}

export const rejectChangeOrder = async (req, res) => {
  const data = await changeOrderService.rejectChangeOrder(req.params.id, validatedBody(req), req.file, req.user)
  res.status(200).json({ success: true, data })
}

export const downloadChangeOrderPdf = async (req, res) => {
  const { buffer, filename } = await getChangeOrderPdf(req.params.id, req.user)
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  res.status(200).send(buffer)
}
