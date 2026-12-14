import { validatedBody } from '../middleware/validate.js'
import * as contractService from '../services/contract.service.js'

export const listContracts = async (req, res) => {
  const { page, limit, search, status } = req.query
  const data = await contractService.listContracts({ page, limit, search, status }, req.user)
  res.status(200).json({ success: true, data })
}

export const getProjectContract = async (req, res) => {
  const data = await contractService.getProjectContract(req.params.projectId, req.user)
  res.status(200).json({ success: true, data })
}

export const createContract = async (req, res) => {
  const data = await contractService.createContract(req.params.projectId, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const updateContract = async (req, res) => {
  const data = await contractService.updateContract(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const deleteContract = async (req, res) => {
  await contractService.deleteContract(req.params.id, req.user)
  res.status(200).json({ success: true, data: null })
}

export const signContract = async (req, res) => {
  const data = await contractService.signContract(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const addItem = async (req, res) => {
  const data = await contractService.addItem(req.params.id, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const updateItem = async (req, res) => {
  const data = await contractService.updateItem(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const deleteItem = async (req, res) => {
  await contractService.deleteItem(req.params.id, req.user)
  res.status(200).json({ success: true, data: null })
}
