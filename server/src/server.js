import './config/env.js' // Load env vars FIRST
import http from 'http'
import app from './app.js'
import { sequelize } from './config/database.js'

const PORT = process.env.PORT || 3000
const server = http.createServer(app)

let shuttingDown = false

async function startServer() {
  try {
    await sequelize.authenticate()
    if (shuttingDown) return
    console.log('[DB] Connected to PostgreSQL via Supabase')

    server.listen(PORT, () => {
      console.log(`[Server] Running on http://localhost:${PORT}`)
      console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (error) {
    console.error('[DB] Connection failed:', error.message)
    process.exit(1)
  }
}

process.once('SIGTERM', () => {
  shuttingDown = true
  // Chờ các request đang xử lý xong trước khi đóng pool PostgreSQL.
  const timeout = setTimeout(() => process.exit(1), 25000)
  timeout.unref()
  server.close(async (error) => {
    try {
      await sequelize.close()
      if (error && error.code !== 'ERR_SERVER_NOT_RUNNING') throw error
      clearTimeout(timeout)
    } catch (err) {
      console.error('[Server] Shutdown failed:', err.message)
      process.exitCode = 1
    }
  })
})

startServer()

