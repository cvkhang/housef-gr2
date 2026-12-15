
import { validatedBody } from '../middleware/validate.js'
import * as service from '../services/payment.service.js'

export const get = async (req, res) => {
  const data = await service.getPaymentSummary(req.params.projectId, req.user)
  res.json({ success: true, data })
}

export const savePlan = async (req, res) => {
  const { milestones } = validatedBody(req)
  const fields = milestones.map(({ title, percentage, dueType, dueDate, acceptanceId, isSettlement }) =>
    ({ title, percentage, dueType, dueDate, acceptanceId, isSettlement }))
  const data = await service.savePaymentPlan(req.params.projectId, fields, req.user)
  res.json({ success: true, data })
}

export const listPayments = async (req, res) => {
  const data = await service.listPayments(req.params.projectId, req.params.id, req.query, req.user)
  res.json({ success: true, data })
}

export const record = async (req, res) => {
  const data = await service.recordPayment(req.params.projectId, req.params.id, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}
