import { validatedBody } from '../middleware/validate.js'
import * as customerService from '../services/customer.service.js'

export const getCustomers = async (req, res) => {
  const { page, limit, search } = req.query
  const data = await customerService.getCustomers({ page, limit, search })
  res.status(200).json({ success: true, data })
}

export const getCustomerById = async (req, res) => {
  const data = await customerService.getCustomerById(req.params.id)
  res.status(200).json({ success: true, data })
}

export const createCustomer = async (req, res) => {
  const data = await customerService.createCustomer(validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const updateCustomer = async (req, res) => {
  const data = await customerService.updateCustomer(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const deleteCustomer = async (req, res) => {
  await customerService.deleteCustomer(req.params.id, req.user)
  res.status(200).json({ success: true, data: null })
}

export const createAccount = async (req, res) => {
  const data = await customerService.createAccount(req.params.id, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const resetAccountPassword = async (req, res) => {
  const data = await customerService.resetAccountPassword(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const setAccountStatus = async (req, res) => {
  const data = await customerService.setAccountStatus(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}
