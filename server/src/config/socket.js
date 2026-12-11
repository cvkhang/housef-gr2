import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import { ProjectMember } from '../models/index.js'
import { allowedOrigins } from './env.js'

let io

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  })

  // Middleware for Authentication
  io.use(async (socket, next) => {
    try {
      // Chỉ nhận token qua auth, không qua query string (URL dễ bị ghi vào log).
      const token = socket.handshake.auth?.token
      if (!token) {
        const err = new Error('Authentication error')
        err.data = { content: 'Please provide a valid token' }
        return next(err)
      }

      const secret = process.env.JWT_SECRET
      const payload = jwt.verify(token, secret)
      socket.user = payload // { userId, role, department }

      next()
    } catch {
      next(new Error('Authentication error'))
    }
  })

  io.on('connection', async (socket) => {
    const userId = socket.user.userId
    
    socket.join(`user:${userId}`)

    try {
      if (socket.user.role === 'STAFF' || socket.user.role === 'MANAGER') {
        const memberships = await ProjectMember.findAll({
          where: { userId },
          attributes: ['projectId']
        })
        memberships.forEach(m => {
          socket.join(`project:${m.projectId}`)
        })
      }
    } catch (err) {
      console.error('[Socket] Error fetching projects for user', userId, err)
    }
  })

  return io
}

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io is not initialized!')
  }
  return io
}
