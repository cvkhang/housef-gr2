import './config/env.js' // Load env vars FIRST
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { sequelize } from './config/database.js'
import errorHandler from './middleware/error-handler.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import projectRoutes from './routes/project.routes.js'
import taskRoutes from './routes/task.routes.js'
import evidenceBaseRoutes from './routes/evidence-base.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import activityRoutes from './routes/activity.routes.js'
import reportRoutes from './routes/report.routes.js'

const app = express()
const PORT = process.env.PORT || 3000

app.use(helmet())
app.get('/api/v1/health', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } })
})

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim().replace(/\/$/, '')); // strip trailing slash
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}))
app.use(morgan('dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/projects', projectRoutes)
app.use('/api/v1/tasks', taskRoutes)
app.use('/api/v1/evidences', evidenceBaseRoutes)
app.use('/api/v1/notifications', notificationRoutes)
app.use('/api/v1/activity-logs', activityRoutes)
app.use('/api/v1/reports', reportRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.url} not found` },
  })
})

app.use(errorHandler)

import http from 'http'
import { initSocket } from './config/socket.js'

const server = http.createServer(app)

async function startServer() {
  try {
    await sequelize.authenticate()
    console.log('[DB] Connected to PostgreSQL via Supabase')

    initSocket(server)
    console.log('[Socket] Initialized Socket.io')

    server.listen(PORT, () => {
      console.log(`[Server] Running on http://localhost:${PORT}`)
      console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (error) {
    console.error('[DB] Connection failed:', error.message)
    process.exit(1)
  }
}

startServer()

export default app
