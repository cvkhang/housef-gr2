import request from 'supertest'
import app from '../../src/app.js'
import { truncateAll, closeDb } from '../helpers/db.js'

describe('Xử lý lỗi chung và giới hạn đăng nhập', () => {
  beforeAll(truncateAll)
  afterAll(closeDb)

  it('JSON sai cú pháp trả 400, không phải 500', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":')

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('lỗi validate trả kèm danh sách trường sai', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'khong-phai-email' })

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(res.body.error.details.map((d) => d.field)).toEqual(expect.arrayContaining(['email', 'password']))
  })

  it('chặn đăng nhập sau 20 lần thử trong 15 phút', async () => {
    const statuses = []
    for (let i = 0; i < 21; i++) {
      const res = await request(app).post('/api/v1/auth/login').send({ email: 'ai.do@housef.vn', password: 'sai' })
      statuses.push(res.status)
    }
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'ai.do@housef.vn', password: 'sai' })

    expect(statuses[0]).toBe(401)
    expect(res.status).toBe(429)
    expect(res.body.error.code).toBe('TOO_MANY_REQUESTS')
  })
})
