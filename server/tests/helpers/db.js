import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { sequelize, User, Project, ProjectMember, Task } from '../../src/models/index.js'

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

// Token giống token do /auth/login cấp, để test không phải đăng nhập lại mỗi lần.
export const tokenFor = (user) => {
  const payload = { userId: user.id, role: user.role, department: user.department, branch: user.branch }
  if (user.role === 'CUSTOMER') {
    payload.customerId = user.customerId
    payload.mustChangePassword = user.mustChangePassword
  }
  return jwt.sign(payload, process.env.JWT_SECRET)
}

export const createProject = (attrs = {}) =>
  Project.create({ name: 'Căn hộ Vinhomes Ocean Park', branch: 'NORTH', status: 'IN_PROGRESS', ...attrs })

export const addMember = (project, user, roleInProject = 'WORKER') =>
  ProjectMember.create({ projectId: project.id, userId: user.id, roleInProject })

export const createTask = (project, attrs = {}) =>
  Task.create({ projectId: project.id, title: 'Thi công trần thạch cao', ...attrs })

export const closeDb = () => sequelize.close()
