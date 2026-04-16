import * as notificationService from '../services/notification.service.js'

export const getNotifications = async (req, res) => {
  const { page, limit, isRead } = req.query
  const data = await notificationService.getNotifications(req.user.userId, { page, limit, isRead })
  res.status(200).json({ success: true, data })
}

export const markAsRead = async (req, res) => {
  const data = await notificationService.markAsRead(req.params.id, req.user.userId)
  res.status(200).json({ success: true, data })
}

export const markAllAsRead = async (req, res) => {
  const data = await notificationService.markAllAsRead(req.user.userId)
  res.status(200).json({ success: true, data })
}
