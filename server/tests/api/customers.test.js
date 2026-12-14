import request from 'supertest'
import app from '../../src/app.js'
import { Customer } from '../../src/models/index.js'
import {
  truncateAll, createUser, closeDb, tokenFor, createProject, addMember,
} from '../helpers/db.js'

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const sampleCustomer = {
  name: 'Anh Nguyễn Văn Tuấn',
  phone: '0912 345 678',
  email: 'tuan.nguyen@gmail.com',
  address: 'Căn 2PN, S2.15 Vinhomes Ocean Park, Gia Lâm, Hà Nội',
  idNumber: '001089012345',
}

describe('Khách hàng', () => {
  let manager, bod, worker

  beforeEach(async () => {
    await truncateAll()
    manager = await createUser({ email: 'quanly@housef.vn', role: 'MANAGER' })
    bod = await createUser({ email: 'giamdoc@housef.vn', role: 'BOD' })
    worker = await createUser({ email: 'tho@housef.vn' })
  })

  afterAll(closeDb)

  it('MANAGER tạo, tìm và sửa khách hàng', async () => {
    const created = await api('post', '/customers', manager).send(sampleCustomer)
    expect(created.status).toBe(201)
    expect(created.body.data.idNumber).toBe('001089012345')

    const found = await api('get', '/customers?search=tuấn', manager)
    expect(found.status).toBe(200)
    expect(found.body.data.total).toBe(1)

    const updated = await api('patch', `/customers/${created.body.data.id}`, manager).send({ phone: '0987654321' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.phone).toBe('0987654321')
  })

  it('thiếu tên hoặc email sai thì báo lỗi theo từng trường', async () => {
    const res = await api('post', '/customers', manager).send({ email: 'khong-phai-email' })
    expect(res.status).toBe(400)
    const fields = res.body.error.details.map((d) => d.field)
    expect(fields).toEqual(expect.arrayContaining(['name', 'email']))
  })

  it('STAFF không xem được danh sách khách (có CCCD), BOD xem được nhưng không sửa được', async () => {
    await Customer.create(sampleCustomer)
    expect((await api('get', '/customers', worker)).status).toBe(403)
    expect((await api('post', '/customers', worker).send(sampleCustomer)).status).toBe(403)
    expect((await api('get', '/customers', bod)).status).toBe(200)
    expect((await api('post', '/customers', bod).send(sampleCustomer)).status).toBe(403)
  })

  it('thành viên dự án thấy tên, SĐT khách nhưng không thấy CCCD/MST', async () => {
    const customer = await Customer.create(sampleCustomer)
    const project = await createProject({ customerId: customer.id })
    await addMember(project, worker, 'WORKER')

    const res = await api('get', `/projects/${project.id}`, worker)
    expect(res.status).toBe(200)
    expect(res.body.data.customer.name).toBe(sampleCustomer.name)
    expect(res.body.data.customer.phone).toBe(sampleCustomer.phone)
    expect(res.body.data.customer.idNumber).toBeUndefined()
  })

  it('gán dự án cho khách không tồn tại thì bị chặn', async () => {
    const res = await api('post', '/projects', manager).send({ name: 'Nhà phố Long Biên', branch: 'NORTH', customerId: 9999 })
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('CUSTOMER_NOT_FOUND')
  })

  it('không xoá được khách đang có dự án', async () => {
    const customer = await Customer.create(sampleCustomer)
    await createProject({ customerId: customer.id })
    const res = await api('delete', `/customers/${customer.id}`, manager)
    expect(res.status).toBe(409)
    expect(await Customer.count()).toBe(1)
  })
})
