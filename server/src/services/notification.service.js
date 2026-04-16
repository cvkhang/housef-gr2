import { Notification } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { getIO } from '../config/socket.js'

export const getNotifications = async (userId, { page = 1, limit = 20, isRead }) => {
  const offset = (page - 1) * limit
  const where = { userId }

  if (isRead !== undefined) {
    where.isRead = isRead === 'true' || isRead === true
  }

  const { count, rows } = await Notification.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    paranoid: false,
  })

  const unreadCount = await Notification.count({ where: { userId, isRead: false }, paranoid: false })

  return {
    notifications: rows,
    unreadCount,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / limit)
  }
}

export const createNotification = async (payload) => {
  // payload: { userId, type, title, message, referenceType, referenceId }
  const notification = await Notification.create(payload)
  
  try {
    getIO().to(`user:${payload.userId}`).emit('notification:new', notification)
  } catch (err) {
    console.error('[Socket] Failed to emit notification:new', err)
  }

  return notification
}

export const markAsRead = async (id, userId) => {
  const notification = await Notification.findOne({ where: { id, userId } })
  if (!notification) throw new AppError(404, 'Notification not found', 'NOTIFICATION_NOT_FOUND')

  await notification.update({ isRead: true })
  return notification
}

export const markAllAsRead = async (userId) => {
  await Notification.update(
    { isRead: true },
    { where: { userId, isRead: false } }
  )
  return { message: 'All notifications marked as read' }
}
