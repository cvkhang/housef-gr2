import request from 'supertest'
import app from '../../src/app.js'
import { truncateAll, createUser, closeDb } from '../helpers/db.js'

describe('POST /api/v1/auth/login', () => {
  beforeEach(truncateAll)
  afterAll(closeDb)

  it('trả về token và thông tin người dùng khi đúng email, mật khẩu', async () => {
    await createUser({ email: 'quan.tran@housef.vn', password: 'password123' })

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'quan.tran@housef.vn', password: 'password123' })

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(typeof res.body.data.token).toBe('string')
    expect(res.body.data.user).toMatchObject({ email: 'quan.tran@housef.vn', role: 'STAFF' })
    expect(res.body.data.user).not.toHaveProperty('password')
  })

  it('token dùng được để gọi /auth/me', async () => {
    await createUser({ email: 'quan.tran@housef.vn' })
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'quan.tran@housef.vn', password: 'password123' })

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.data.token}`)

    expect(res.status).toBe(200)
    expect(res.body.data.email).toBe('quan.tran@housef.vn')
  })

  it('trả về 401 khi sai mật khẩu', async () => {
    await createUser({ email: 'quan.tran@housef.vn' })

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'quan.tran@housef.vn', password: 'sai-mat-khau' })

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('trả về 401 khi email không tồn tại', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'khong.co@housef.vn', password: 'password123' })

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('trả về 403 khi tài khoản bị khóa', async () => {
    await createUser({ email: 'quan.tran@housef.vn', status: 'LOCKED' })

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'quan.tran@housef.vn', password: 'password123' })

    expect(res.status).toBe(403)
    expect(res.body.error.code).toBe('ACCOUNT_LOCKED')
  })

  it('trả về 400 khi email sai định dạng', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'khong-phai-email', password: 'password123' })

    expect(res.status).toBe(400)
  })
})
