import request from 'supertest'
import app from '../../src/app.js'
import { Customer, User } from '../../src/models/index.js'
import { truncateAll, createUser, closeDb, tokenFor, createProject } from '../helpers/db.js'

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const login = (email, password) => request(app).post('/api/v1/auth/login').send({ email, password })

describe('Tài khoản khách hàng', () => {
  let manager, bod, customer

  beforeEach(async () => {
    await truncateAll()
    manager = await createUser({ email: 'quanly@housef.vn', role: 'MANAGER' })
    bod = await createUser({ email: 'giamdoc@housef.vn', role: 'BOD' })
    customer = await Customer.create({ name: 'Anh Nguyễn Văn Tuấn', phone: '0912345678' })
  })

  afterAll(closeDb)

  it('MANAGER tạo tài khoản, mật khẩu tạm chỉ trả một lần và đăng nhập được', async () => {
    const res = await api('post', `/customers/${customer.id}/account`, manager).send({ email: 'tuan@gmail.com' })
    expect(res.status).toBe(201)
    expect(res.body.data.tempPassword).toMatch(/^[A-Za-z0-9]{10}$/)
    expect(res.body.data.account).toMatchObject({ email: 'tuan@gmail.com', status: 'ACTIVE', mustChangePassword: true })
    expect(res.body.data.account).not.toHaveProperty('password')

    const detail = await api('get', `/customers/${customer.id}`, manager)
    expect(detail.body.data.account.email).toBe('tuan@gmail.com')
    expect(JSON.stringify(detail.body.data)).not.toContain(res.body.data.tempPassword)

    const session = await login('tuan@gmail.com', res.body.data.tempPassword)
    expect(session.status).toBe(200)
    expect(session.body.data.user).toMatchObject({ role: 'CUSTOMER', customerId: customer.id, mustChangePassword: true })
  })

  it('mỗi khách chỉ một tài khoản, email không được trùng', async () => {
    await api('post', `/customers/${customer.id}/account`, manager).send({ email: 'tuan@gmail.com' })
    const again = await api('post', `/customers/${customer.id}/account`, manager).send({ email: 'khac@gmail.com' })
    expect(again.status).toBe(409)

    const other = await Customer.create({ name: 'Chị Lan' })
    const dup = await api('post', `/customers/${other.id}/account`, manager).send({ email: 'quanly@housef.vn' })
    expect(dup.status).toBe(409)
  })

  it('BOD không tạo, cấp lại mật khẩu hay khoá được tài khoản khách', async () => {
    const create = await api('post', `/customers/${customer.id}/account`, bod).send({ email: 'tuan@gmail.com' })
    expect(create.status).toBe(403)
    const reset = await api('post', `/customers/${customer.id}/account/reset-password`, bod)
    expect(reset.status).toBe(403)
  })

  it('cấp lại mật khẩu tạm làm mật khẩu cũ hết dùng; khoá thì không đăng nhập được', async () => {
    const created = await api('post', `/customers/${customer.id}/account`, manager).send({ email: 'tuan@gmail.com' })
    const reset = await api('post', `/customers/${customer.id}/account/reset-password`, manager)
    expect(reset.status).toBe(200)
    expect(reset.body.data.tempPassword).not.toBe(created.body.data.tempPassword)
    expect((await login('tuan@gmail.com', created.body.data.tempPassword)).status).toBe(401)

    const locked = await api('patch', `/customers/${customer.id}/account`, manager).send({ status: 'LOCKED' })
    expect(locked.body.data.status).toBe('LOCKED')
    expect((await login('tuan@gmail.com', reset.body.data.tempPassword)).status).toBe(403)
  })

  it('khách đổi mật khẩu tạm thì nhận token mới không còn cờ phải đổi', async () => {
    const created = await api('post', `/customers/${customer.id}/account`, manager).send({ email: 'tuan@gmail.com' })
    const session = await login('tuan@gmail.com', created.body.data.tempPassword)

    const wrong = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${session.body.data.token}`)
      .send({ currentPassword: 'sai-mat-khau', newPassword: 'matkhaumoi123' })
    expect(wrong.status).toBe(400)

    const changed = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${session.body.data.token}`)
      .send({ currentPassword: created.body.data.tempPassword, newPassword: 'matkhaumoi123' })
    expect(changed.status).toBe(200)
    expect(changed.body.data.user.mustChangePassword).toBe(false)

    const me = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${changed.body.data.token}`)
    expect(me.body.data.mustChangePassword).toBe(false)
    expect((await login('tuan@gmail.com', 'matkhaumoi123')).status).toBe(200)
  })

  it('khách bị chặn khỏi mọi API nội bộ nhưng vẫn xem được hồ sơ và thông báo', async () => {
    const project = await createProject({ customerId: customer.id })
    const account = await createUser({ email: 'tuan@gmail.com', role: 'CUSTOMER', department: null, customerId: customer.id })

    const internal = [
      '/projects', `/projects/${project.id}`, `/projects/${project.id}/tasks`, `/projects/${project.id}/contract`,
      '/tasks', '/users', '/customers', `/customers/${customer.id}`, '/contracts', '/change-orders/1',
      '/reports/dashboard', '/activity-logs',
    ]
    for (const url of internal) {
      const res = await api('get', url, account)
      expect([url, res.status]).toEqual([url, 403])
    }

    expect((await api('get', '/auth/me', account)).status).toBe(200)
    expect((await api('get', '/notifications', account)).status).toBe(200)
  })

  it('không thêm được tài khoản khách làm thành viên dự án; danh sách nhân viên không có khách', async () => {
    const admin = await createUser({ email: 'admin@housef.vn', role: 'ADMIN' })
    const project = await createProject()
    const account = await createUser({ email: 'tuan@gmail.com', role: 'CUSTOMER', department: null, customerId: customer.id })

    const add = await api('post', `/projects/${project.id}/members`, admin).send({ userId: account.id, roleInProject: 'WORKER' })
    expect(add.status).toBe(400)

    const users = await api('get', '/users?limit=100', admin)
    expect(users.body.data.users.map((u) => u.email)).not.toContain('tuan@gmail.com')

    const edit = await api('patch', `/users/${account.id}`, admin).send({ role: 'STAFF' })
    expect(edit.status).toBe(400)
    expect((await User.findByPk(account.id)).role).toBe('CUSTOMER')
  })
})
