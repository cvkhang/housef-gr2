import { validatedBody } from '../middleware/validate.js'
import * as authService from '../services/auth.service.js'

export const login = async (req, res) => {
  const { email, password } = req.body
  
  const result = await authService.login(email, password)
  
  res.status(200).json({
    success: true,
    data: result
  })
}

export const logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  })
}

export const getMe = async (req, res) => {
  const userId = req.user.userId
  
  const user = await authService.getUserContext(userId)
  
  res.status(200).json({
    success: true,
    data: user
  })
}

export const changePassword = async (req, res) => {
  const data = await authService.changePassword(req.user.userId, validatedBody(req))
  res.status(200).json({ success: true, data })
}
