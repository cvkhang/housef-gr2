import request from 'supertest'
import app from '../../src/app.js'
import { truncateAll, createUser, closeDb, tokenFor, createProject } from '../helpers/db.js'

const listProjects = (user, query = '') =>
  request(app).get(`/api/v1/projects${query}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const names = (res) => res.body.data.projects.map((p) => p.name).sort()

describe('Lọc dự án theo chi nhánh', () => {
  let bod

  beforeAll(async () => {
    await truncateAll()
    bod = await createUser({ email: 'bod.bac@housef.vn', role: 'BOD', branch: 'NORTH' })
    await createProject({ name: 'Dự án Bắc', branch: 'NORTH' })
    await createProject({ name: 'Dự án Nam', branch: 'SOUTH' })
  })

  afterAll(closeDb)

  it('đăng nhập trả về chi nhánh của người dùng', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'bod.bac@housef.vn', password: 'password123' })
    expect(res.body.data.user.branch).toBe('NORTH')
  })

  it('BOD có chi nhánh mặc định chỉ thấy dự án chi nhánh của mình', async () => {
    expect(names(await listProjects(bod))).toEqual(['Dự án Bắc'])
  })

  it('branch=ALL thấy mọi chi nhánh, branch cụ thể lọc theo chi nhánh đó', async () => {
    expect(names(await listProjects(bod, '?branch=ALL'))).toEqual(['Dự án Bắc', 'Dự án Nam'])
    expect(names(await listProjects(bod, '?branch=SOUTH'))).toEqual(['Dự án Nam'])
  })
})
