import dotenv from 'dotenv'

dotenv.config({ quiet: true })

// Thiếu biến bắt buộc thì dừng ngay khi khởi động, thay vì lỗi khó hiểu lúc có request đầu tiên.
const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET']
const missing = REQUIRED_ENV.filter((name) => !process.env[name])
if (missing.length > 0) {
  throw new Error(`Thiếu biến môi trường: ${missing.join(', ')}. Xem server/.env.example.`)
}

// Danh sách origin được gọi API và Socket.IO, ví dụ CLIENT_URL=https://housef.vercel.app,http://localhost:5173
export const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
