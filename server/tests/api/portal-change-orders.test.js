import { jest } from '@jest/globals'

// Không dựng PDF thật trong test (pdfmake nạp font ESM); chỉ kiểm quyền tải phiếu.
jest.unstable_mockModule('../../src/services/pdf.service.js', () => ({
  renderPdf: async () => Buffer.from('%PDF-1.4 test'),
}))

const { default: request } = await import('supertest')
const { default: app } = await import('../../src/app.js')
const { BoqItem, Contract, Customer, Notification } = await import('../../src/models/index.js')
const { truncateAll, createUser, closeDb, tokenFor, createProject, addMember } = await import('../helpers/db.js')

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

describe('Cổng khách hàng: phiếu phát sinh', () => {
  let lead, deputy, account, otherAccount, project, contract

  const createOrder = async (submit = true) => {
    const order = (await api('post', `/contracts/${contract.id}/change-orders`, lead).send({
      title: 'Thêm tủ giày sảnh',
      reason: 'Khách muốn thêm chỗ để giày',
      items: [{ groupName: 'Sảnh', name: 'Tủ giày âm tường', unit: 'bộ', quantity: '2', unitPrice: 3500000 }],
    })).body.data
    if (submit) await api('post', `/change-orders/${order.id}/submit`, lead)
    return order
  }

  beforeEach(async () => {
    await truncateAll()
    lead = await createUser({ email: 'truong.da@housef.vn', role: 'MANAGER' })
    deputy = await createUser({ email: 'pho.da@housef.vn' })
    const customer = await Customer.create({ name: 'Anh Tuấn' })
    const other = await Customer.create({ name: 'Chị Lan' })
    account = await createUser({ email: 'tuan@gmail.com', role: 'CUSTOMER', department: null, customerId: customer.id })
    otherAccount = await createUser({ email: 'lan@gmail.com', role: 'CUSTOMER', department: null, customerId: other.id })
    project = await createProject({ customerId: customer.id })
    await addMember(project, lead, 'LEAD')
    await addMember(project, deputy, 'DEPUTY')
    contract = (await api('post', `/projects/${project.id}/contract`, lead).send({ code: 'HĐ-2026/012' })).body.data
    await api('post', `/contracts/${contract.id}/items`, lead).send({ name: 'Trần thạch cao', unit: 'm²', quantity: '10', unitPrice: 1000000 })
    await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-01' })
  })

  afterAll(closeDb)

  it('khách thấy phiếu đã gửi, không thấy phiếu nháp; tổng quan đếm phiếu chờ duyệt', async () => {
    const pending = await createOrder()
    const draft = await createOrder(false)

    const list = await api('get', `/portal/projects/${project.id}/change-orders`, account)
    expect(list.status).toBe(200)
    expect(list.body.data.changeOrders.map((o) => o.id)).toEqual([pending.id])
    expect((await api('get', `/portal/change-orders/${draft.id}`, account)).status).toBe(404)

    const detail = await api('get', `/portal/change-orders/${pending.id}`, account)
    expect(detail.body.data).toMatchObject({ code: 'PS-01', status: 'PENDING_CUSTOMER', totalAmount: '7000000' })
    expect(detail.body.data.items).toHaveLength(1)
    expect(detail.body.data).not.toHaveProperty('decisionEvidencePath')

    const overview = await api('get', `/portal/projects/${project.id}`, account)
    expect(overview.body.data.pendingChangeOrders).toBe(1)
  })

  it('khách duyệt thì giá trị hợp đồng tăng, ghi là khách tự duyệt và báo Trưởng/Phó dự án', async () => {
    const order = await createOrder()
    const res = await api('post', `/portal/change-orders/${order.id}/approve`, account).send({})
    expect(res.status).toBe(200)
    expect(res.body.data).toMatchObject({ status: 'APPROVED', decisionVia: 'CUSTOMER' })

    expect((await Contract.findByPk(contract.id)).currentValue).toBe('17000000')
    expect(await BoqItem.count({ where: { changeOrderId: order.id } })).toBe(1)
    const notified = await Notification.findAll({ where: { type: 'CHANGE_ORDER_DECIDED' } })
    expect(notified.map((n) => n.userId).sort()).toEqual([lead.id, deputy.id].sort())

    const internal = await api('get', `/change-orders/${order.id}`, lead)
    expect(internal.body.data.history[0]).toMatchObject({ action: 'APPROVE', user: { id: account.id } })

    const again = await api('post', `/portal/change-orders/${order.id}/approve`, account).send({})
    expect(again.status).toBe(409)
  })

  it('khách từ chối phải có lý do, giá trị hợp đồng giữ nguyên', async () => {
    const order = await createOrder()
    expect((await api('post', `/portal/change-orders/${order.id}/reject`, account).send({ note: ' ' })).status).toBe(400)
    const res = await api('post', `/portal/change-orders/${order.id}/reject`, account).send({ note: 'Đơn giá tủ cao quá' })
    expect(res.body.data).toMatchObject({ status: 'REJECTED', decisionVia: 'CUSTOMER', decisionNote: 'Đơn giá tủ cao quá' })
    expect((await Contract.findByPk(contract.id)).currentValue).toBe('10000000')
  })

  it('khách khác không xem, không duyệt, không tải PDF được (404); nhân viên không dùng API duyệt của khách', async () => {
    const order = await createOrder()
    for (const [method, url] of [
      ['get', `/portal/change-orders/${order.id}`],
      ['get', `/portal/change-orders/${order.id}/pdf`],
      ['post', `/portal/change-orders/${order.id}/approve`],
      ['get', `/portal/projects/${project.id}/change-orders`],
    ]) {
      const res = await api(method, url, otherAccount).send({})
      expect([url, res.status]).toEqual([url, 404])
    }
    expect((await api('post', `/portal/change-orders/${order.id}/approve`, lead).send({})).status).toBe(403)
    expect((await api('get', `/change-orders/${order.id}/pdf`, account)).status).toBe(403)

    const pdf = await api('get', `/portal/change-orders/${order.id}/pdf`, account)
    expect(pdf.status).toBe(200)
    expect(pdf.headers['content-type']).toBe('application/pdf')
  })
})
