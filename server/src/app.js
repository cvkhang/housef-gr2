import { allowedOrigins } from './config/env.js' // Nạp biến môi trường trước mọi import khác
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import errorHandler from './middleware/error-handler.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import projectRoutes from './routes/project.routes.js'
import taskRoutes from './routes/task.routes.js'
import evidenceBaseRoutes from './routes/evidence-base.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import activityRoutes from './routes/activity.routes.js'
import reportRoutes from './routes/report.routes.js'
import customerRoutes from './routes/customer.routes.js'
import { contractRouter, boqItemRouter } from './routes/contract.routes.js'
import changeOrderRoutes from './routes/change-order.routes.js'
import portalRoutes from './routes/portal.routes.js'
import { designRouter, designVersionRouter } from './routes/design.routes.js'

const app = express()

// Render/Vercel đặt server sau một proxy: tin 1 tầng proxy để req.ip là IP thật của người dùng
// (cần cho giới hạn số lần đăng nhập).
app.set('trust proxy', 1)

app.use(helmet())
app.get('/api/v1/health', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } })
})

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}))
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'))
// File tải lên đi qua multer (giới hạn riêng), body JSON không cần lớn.
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/projects', projectRoutes)
app.use('/api/v1/tasks', taskRoutes)
app.use('/api/v1/evidences', evidenceBaseRoutes)
app.use('/api/v1/notifications', notificationRoutes)
app.use('/api/v1/activity-logs', activityRoutes)
app.use('/api/v1/reports', reportRoutes)
app.use('/api/v1/customers', customerRoutes)
app.use('/api/v1/contracts', contractRouter)
app.use('/api/v1/boq-items', boqItemRouter)
app.use('/api/v1/change-orders', changeOrderRoutes)
app.use('/api/v1/designs', designRouter)
app.use('/api/v1/design-versions', designVersionRouter)
app.use('/api/v1/portal', portalRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.url} not found` },
  })
})

app.use(errorHandler)

export default app
