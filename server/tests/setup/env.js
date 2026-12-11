// Chạy trước mỗi file test, trước khi import app/model: trỏ Sequelize vào CSDL test.
import fs from 'fs'
import { STATE_FILE } from './shared.js'

const { url } = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = url
process.env.DB_SSL = 'false'
process.env.JWT_SECRET = 'test-secret'
process.env.JWT_EXPIRES_IN = '1h'
// Supabase Storage không được gọi trong test; chỉ cần giá trị hợp lệ để khởi tạo client.
process.env.SUPABASE_URL = 'http://localhost:54321'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'
process.env.SUPABASE_ANON_KEY = 'test-anon-key'
