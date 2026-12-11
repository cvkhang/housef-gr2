import bcrypt from 'bcryptjs'
import { sequelize, User } from '../../src/models/index.js'

// Xóa dữ liệu mọi bảng (giữ schema) để mỗi test bắt đầu từ CSDL rỗng.
export const truncateAll = async () => {
  const [rows] = await sequelize.query(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'schema_migrations'"
  )
  if (rows.length === 0) return
  const tables = rows.map((r) => `"${r.tablename}"`).join(', ')
  await sequelize.query(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`)
}

export const createUser = async ({ password = 'password123', ...attrs } = {}) =>
  User.create({
    fullName: 'Trần Minh Quân',
    email: 'quan.tran@housef.vn',
    role: 'STAFF',
    department: 'CONSTRUCTION',
    status: 'ACTIVE',
    ...attrs,
    password: await bcrypt.hash(password, 4),
  })

export const closeDb = () => sequelize.close()
