import './config/env.js' // Load env vars FIRST
import http from 'http'
import app from './app.js'
import { sequelize } from './config/database.js'
import { initSocket } from './config/socket.js'

const PORT = process.env.PORT || 3000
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

