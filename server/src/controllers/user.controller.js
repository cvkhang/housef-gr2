import * as userService from '../services/user.service.js'

export const getUsers = async (req, res) => {
  const { page, limit, search, role, status, branch } = req.query
  const data = await userService.getUsers({ page, limit, search, role, status, branch })
  
  res.status(200).json({ success: true, data })
}

export const createUser = async (req, res) => {
  const data = await userService.createUser(req.body, req.user)
  res.status(201).json({ success: true, data })
}

export const updateUser = async (req, res) => {
  const data = await userService.updateUser(req.params.id, req.body, req.user)
  res.status(200).json({ success: true, data })
}

export const deleteUser = async (req, res) => {
  const data = await userService.deleteUser(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}
