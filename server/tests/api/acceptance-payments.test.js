
import { jest } from '@jest/globals'
import request from 'supertest'

jest.unstable_mockModule('../../src/services/pdf.service.js', () => ({
  renderPdf: async (definition) => Buffer.from('%PDF-1.4 ' + JSON.stringify(definition)),
}))

const { default: app } = await import('../../src/app.js')
const { Contract, Customer, Payment } = await import('../../src/models/index.js')
const { addMember, closeDb, createProject, createTask, createUser, tokenFor, truncateAll } = await import('../helpers/db.js')

const api = (method, url, user) => request(app)[method]('/api/v1' + url).set('Authorization', 'Bearer ' + tokenFor(user))

describe('Nghiệm thu và thanh toán', () => {
  let project, contract, task, lead, worker, customer, otherCustomer
  const base = (portal = false) => (portal ? '/portal' : '') + '/projects/' + project.id
  const create = () => api('post', base() + '/acceptances', lead).send({ title: 'Bàn giao', taskIds: [task.id] })
  const send = (id) => api('post', base() + '/acceptances/' + id + '/submit', lead)
  const decide = (id, action, data, user = customer) =>
    api('post', base(true) + '/acceptances/' + id + '/' + action, user).send(data)

  const plan = (acceptanceId) => [
    { title: 'Đặt cọc', percentage: '30', dueType: 'DATE', dueDate: '2026-01-01', isSettlement: false },
    { title: 'Quyết toán', percentage: '65', dueType: 'ACCEPTANCE', acceptanceId, isSettlement: true },
    { title: 'Giữ lại bảo hành', percentage: '5', dueType: 'WARRANTY_END', dueDate: '2030-01-01', isSettlement: false },
  ]

  beforeEach(async () => {
    await truncateAll()
    const record = await Customer.create({ name: 'Khách mẫu A' })
    const other = await Customer.create({ name: 'Khách mẫu B' })
    ;[lead, worker, customer, otherCustomer] = await Promise.all([
      createUser({ email: 'lead@housef.test', role: 'MANAGER' }),
      createUser({ email: 'worker@housef.test' }),
      createUser({ email: 'customer@housef.test', role: 'CUSTOMER', department: null, customerId: record.id }),
      createUser({ email: 'other@housef.test', role: 'CUSTOMER', department: null, customerId: other.id }),
    ])
    project = await createProject({ customerId: record.id })
    contract = await Contract.create({ projectId: project.id, code: 'HD-01', status: 'SIGNED', signedDate: '2026-01-01', originalValue: 1000000, currentValue: 1000000, createdBy: lead.id })
    task = await createTask(project, { status: 'DONE' })
    await Promise.all([addMember(project, lead, 'LEAD'), addMember(project, worker)])
  })

  afterAll(closeDb)

  const setupPlan = async () => {
    const { id } = (await create()).body.data
    const path = base() + '/payments'
    const schedule = { milestones: plan(id) }
    const saved = await api('put', path, lead).send(schedule)
    expect(saved.status).toBe(200)
    const receipts = path + '/' + saved.body.data.milestones[0].id + '/receipts'
    const receipt = { amount: '100000', receivedOn: '2026-01-01', requestId: '1668847d-a494-4c12-88e6-4d70382760e5' }
    return { id, path, schedule, receipts, receipt }
  }

  it('BOD chỉ xem, không lập lịch, ghi thu hoặc gửi nghiệm thu kể cả khi là phó dự án', async () => {
    const bod = await createUser({ email: 'bod@housef.test', role: 'BOD' })
    await addMember(project, bod, 'DEPUTY')
    const { id, path, schedule, receipts, receipt } = await setupPlan()
    const acceptance = base() + '/acceptances/' + id
    expect((await api('get', path, bod)).status).toBe(200)
    expect((await api('get', acceptance, bod)).status).toBe(200)
    expect((await api('put', path, bod).send(schedule)).status).toBe(403)
    expect((await api('post', receipts, bod).send(receipt)).status).toBe(403)
    expect((await api('post', acceptance + '/submit', bod)).status).toBe(403)
  })

  it.each(['SUPERVISOR', 'DESIGNER'])('%s xem nghiệm thu nhưng không thấy tiền', async role => {
    const member = await createUser({ email: 'member@housef.test' })
    await addMember(project, member, role)
    const { id, path, receipts } = await setupPlan()
    await send(id)
    const detail = await api('get', base() + '/acceptances/' + id, member)
    expect(detail.status).toBe(200)
    expect(JSON.stringify(detail.body.data)).not.toMatch(/"(?:amount|currentValue|originalValue|unitPrice|totalAmount)"|1000000/)
    expect((await api('get', path, member)).status).toBe(403)
    expect((await api('get', receipts, member)).status).toBe(403)
  })

  it('khóa lịch ngay sau lần ghi thu đầu tiên', async () => {
    const { path, schedule, receipts, receipt } = await setupPlan()
    expect((await api('post', receipts, lead).send(receipt)).status).toBe(201)
    schedule.milestones[0].title = 'Thay đợt đặt cọc'
    expect((await api('put', path, lead).send(schedule)).status).toBe(409)
    const saved = await api('get', path, lead)
    expect(saved.body.data.milestones[0].title).toBe('Đặt cọc')
    expect(saved.body.data.summary.totalPaid).toBe('100000')
  })

  it('giữ lịch sử khi gửi lại và chỉ phiên bản hiện tại được xác nhận', async () => {
    const created = await create()
    expect(created.status).toBe(201)
    const { id } = created.body.data
    const path = base(true) + '/acceptances/' + id
    expect((await api('get', path, customer)).status).toBe(404)
    expect((await send(id)).status).toBe(200)
    expect((await api('get', path + '/pdf', customer)).status).toBe(409)
    expect((await decide(id, 'request-changes', { round: 1, note: '' })).status).toBe(400)
    expect((await decide(id, 'request-changes', { round: 1, note: 'Kiểm tra lại trần' })).status).toBe(200)
    expect((await api('put', base() + '/acceptances/' + id, lead).send({ title: 'Bàn giao sau xử lý', taskIds: [task.id] })).status).toBe(200)
    expect((await api('get', path, customer)).body.data.title).toBe('Bàn giao')
    expect((await send(id)).status).toBe(200)
    expect((await decide(id, 'confirm', { round: 1 })).status).toBe(409)
    const confirmed = await decide(id, 'confirm', { round: 2 })
    expect(confirmed.status).toBe(200)
    expect(confirmed.body.data.history.map(({ status, round }) => [status, round])).toEqual([
      ['PENDING_CUSTOMER', 1], ['CHANGES_REQUESTED', 1], ['PENDING_CUSTOMER', 2], ['CONFIRMED', 2],
    ])
    expect((await decide(id, 'confirm', { round: 2 })).status).toBe(409)
    const pdf = await api('get', path + '/pdf', customer)
    expect(pdf.status).toBe(200)
    expect(pdf.body.toString()).toContain('HouseF (giả định)')
    expect(pdf.headers['content-type']).toMatch(/application\/pdf/)
  })

  it('chặn khách khác truy cập phiếu, chặn thợ lập phiếu và chặn công việc ngoài dự án', async () => {
    const { id } = (await create()).body.data
    await send(id)
    expect((await api('get', base(true) + '/acceptances/' + id, otherCustomer)).status).toBe(404)
    expect((await api('get', base(true) + '/acceptances/' + id + '/pdf', otherCustomer)).status).toBe(404)
    expect((await decide(id, 'confirm', { round: 1 }, otherCustomer)).status).toBe(404)
    expect((await api('get', base(true) + '/payments', otherCustomer)).status).toBe(404)
    expect((await api('get', base() + '/payments', worker)).status).toBe(403)
    expect((await api('post', base() + '/acceptances', worker).send({ title: 'Bàn giao', taskIds: [task.id] })).status).toBe(403)

    const foreignTask = await createTask(await createProject(), { status: 'DONE' })
    const incomplete = await createTask(project)
    for (const invalidId of [foreignTask.id, incomplete.id]) {
      expect((await api('post', base() + '/acceptances', lead).send({ title: 'Bàn giao', taskIds: [invalidId] })).status).toBe(422)
    }
  })

  it('tính công nợ theo từng điều kiện, cộng phát sinh vào đợt quyết toán và thu nhiều lần', async () => {
    const { id } = (await create()).body.data
    const paymentPath = base() + '/payments'
    const badPlan = plan(id)
    badPlan[0].percentage = '31'
    expect((await api('put', paymentPath, lead).send({ milestones: badPlan })).status).toBe(422)

    const saved = await api('put', paymentPath, lead).send({ milestones: plan(id) })
    expect(saved.status).toBe(200)
    const [deposit] = saved.body.data.milestones
    expect(saved.body.data.milestones.map(({ status }) => status)).toEqual(['DUE', 'NOT_DUE', 'NOT_DUE'])
    expect(saved.body.data.summary).toMatchObject({ remaining: '1000000', dueUnpaid: '300000' })
    await contract.update({ currentValue: '1200000' })
    await send(id)
    await decide(id, 'confirm', { round: 1 })
    const portal = await api('get', base(true) + '/payments', customer)
    expect(portal.body.data.milestones.map(({ amount }) => amount)).toEqual(['300000', '850000', '50000'])
    expect(portal.body.data.summary.dueUnpaid).toBe('1150000')

    const receiptPath = paymentPath + '/' + deposit.id + '/receipts'
    const receipt = { amount: '100000', note: 'Ghi chú nội bộ', receivedOn: '2026-01-01', requestId: '1668847d-a494-4c12-88e6-4d70382760e5' }
    expect((await api('post', receiptPath, lead).send({ ...receipt, amount: ['100000'] })).status).toBe(400)
    expect((await api('post', receiptPath, lead).send(receipt)).status).toBe(201)
    expect((await api('post', receiptPath, lead).send(receipt)).status).toBe(201)
    expect(await Payment.count()).toBe(1)
    expect((await api('get', paymentPath, lead)).body.data.milestones[0].status).toBe('PARTIAL')

    const concurrent = await Promise.all([
      api('post', receiptPath, lead).send({ ...receipt, amount: '200000', requestId: 'd0a08c1a-a21e-4d87-8228-a56a8840f282' }),
      api('post', receiptPath, lead).send({ ...receipt, amount: '200000', requestId: 'e7933ecb-8f1f-4886-bed4-015fbad6e1ec' }),
    ])
    expect(concurrent.map(({ status }) => status).sort()).toEqual([201, 422])
    expect((await api('put', paymentPath, lead).send({ milestones: plan(id) })).status).toBe(409)
    const paid = await api('get', paymentPath, lead)
    expect(paid.body.data.summary).toMatchObject({ totalPaid: '300000', remaining: '900000', dueUnpaid: '850000' })
    expect(paid.body.data.milestones[0].status).toBe('PAID')

    const receipts = await api('get', base(true) + '/payments/' + deposit.id + '/receipts', customer)
    expect(receipts.body.data.payments).toHaveLength(2)
    expect(JSON.stringify(receipts.body.data)).not.toContain('Ghi chú nội bộ')
    expect((await api('get', base(true) + '/payments/' + deposit.id + '/receipts', otherCustomer)).status).toBe(404)

    const outsider = await createUser({ email: 'other-lead@housef.test', role: 'MANAGER' })
    await addMember(project, outsider, 'SUPERVISOR')
    const audit = '/activity-logs?entityType=PAYMENT'
    expect((await api('get', audit, lead)).body.data.total).toBe(2)
    expect((await api('get', audit, outsider)).body.data.total).toBe(0)
  })
})
