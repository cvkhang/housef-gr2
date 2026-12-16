import request from 'supertest'
import { jest } from '@jest/globals'
const upload = jest.fn(async () => ({ error: null }))
const remove = jest.fn(async () => ({ error: null }))
jest.unstable_mockModule('../../src/config/supabase.js', () => ({
  supabase: { storage: { from: () => ({ upload, remove }) } },
}))
const { default: app } = await import('../../src/app.js')
import { ActivityLog, BoqItem, Contract } from '../../src/models/index.js'
import {
  truncateAll, createUser, closeDb, tokenFor, createProject, addMember, createTask,
} from '../helpers/db.js'

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const ceiling = { groupName: 'Phòng khách', name: 'Trần thạch cao phẳng', unit: 'm²', quantity: '12.5', unitPrice: 1250000 }

describe('Phiếu phát sinh', () => {
  let lead, deputy, worker, otherLead, project, contract, ceilingItem

  const draftOrder = (user = lead, items) =>
    api('post', `/contracts/${contract.id}/change-orders`, user).send({
      title: 'Thêm tủ giày, giảm trần thạch cao',
      reason: 'Khách đổi thiết kế sảnh vào',
      items: items ?? [
        { groupName: 'Sảnh', name: 'Tủ giày âm tường', unit: 'bộ', quantity: '2', unitPrice: 3500000 },
        { boqItemId: ceilingItem.id, groupName: 'Phòng khách', name: 'Giảm trần thạch cao', unit: 'm²', quantity: '-2.5', unitPrice: 1250000 },
      ],
    })
  const pendingOrder = async () => {
    const order = (await draftOrder()).body.data
    await api('post', `/change-orders/${order.id}/submit`, lead)
    return order
  }
  const approve = (id, user = deputy, note = 'Khách đồng ý qua Zalo lúc 9h ngày 14/12') =>
    api('post', `/change-orders/${id}/approve`, user).send({ note })

  beforeEach(async () => {
    await truncateAll()
    lead = await createUser({ email: 'truong.da@housef.vn', role: 'MANAGER' })
    deputy = await createUser({ email: 'pho.da@housef.vn' })
    worker = await createUser({ email: 'tho@housef.vn' })
    otherLead = await createUser({ email: 'truong.da.khac@housef.vn', role: 'MANAGER' })
    project = await createProject()
    await addMember(project, lead, 'LEAD')
    await addMember(project, deputy, 'DEPUTY')
    await addMember(project, worker, 'WORKER')
    const otherProject = await createProject({ name: 'Nhà phố Long Biên' })
    await addMember(otherProject, otherLead, 'LEAD')

    contract = (await api('post', `/projects/${project.id}/contract`, lead).send({ code: 'HĐ-2026/012' })).body.data
    ceilingItem = (await api('post', `/contracts/${contract.id}/items`, lead).send(ceiling)).body.data
    await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-01' })
  })

  afterAll(closeDb)

  it.each(['approve', 'reject'])('hoàn tác %s và dọn đúng ảnh nếu ghi nhật ký thất bại', async action => {
    const order = await pendingOrder()
    const failAction = action === 'approve' ? 'VALUE_CHANGE' : 'REJECT'
    ActivityLog.addHook('beforeCreate', 'failDecision', log => {
      if (log.action === failAction) throw new Error('Simulated log failure')
    })
    try {
      const response = await api('post', '/change-orders/' + order.id + '/' + action, lead)
        .field('note', 'Xác nhận qua tin nhắn')
        .attach('evidence', Buffer.from([255, 216, 255]), 'message.jpg')
      expect(response.status).toBe(500)
      expect(remove).toHaveBeenCalledWith([upload.mock.calls.at(-1)[0]])
      expect((await Contract.findByPk(contract.id)).currentValue).toBe('15625000')
      expect(await BoqItem.count({ where: { changeOrderId: order.id } })).toBe(0)
      const view = (await api('get', '/change-orders/' + order.id, lead)).body.data
      expect(view.status).toBe('PENDING_CUSTOMER')
      expect(view.history.map(entry => entry.action)).toEqual(['SUBMIT', 'CREATE'])
    } finally {
      ActivityLog.removeHook('beforeCreate', 'failDecision')
    }
  })

  it('lọc cả nhật ký cũ theo dự án và mặc định ẩn loại chưa khai báo', async () => {
    const order = await pendingOrder()
    await approve(order.id)
    const task = await createTask(project)
    await ActivityLog.bulkCreate(['TASK', 'UNKNOWN'].map(entityType => ({
      userId: lead.id, action: 'CREATE', entityType, entityId: task.id, details: {},
    })))
    const logs = async user => (await api('get', '/activity-logs', user)).body.data.activities
    expect(await logs(otherLead)).toEqual([])
    await addMember(project, otherLead, 'SUPERVISOR')
    expect(await logs(otherLead)).toMatchObject([{ entityType: 'TASK', entityId: task.id }])
    const types = new Set((await logs(lead)).map(log => log.entityType))
    expect(types).toEqual(new Set(['CONTRACT', 'CHANGE_ORDER', 'BOQ_ITEM', 'TASK']))
    const bod = await createUser({ email: 'board@housef.test', role: 'BOD' })
    expect((await logs(bod)).some(log => log.entityType === 'UNKNOWN')).toBe(true)
  })

  it('duyệt phiếu thì giá trị hợp đồng tự cập nhật, dòng phát sinh vào dự toán, có lưu vết', async () => {
    const created = await draftOrder()
    expect(created.status).toBe(201)
    expect(created.body.data).toMatchObject({ code: 'PS-01', status: 'DRAFT', totalAmount: '3875000' })

    const submitted = await api('post', `/change-orders/${created.body.data.id}/submit`, lead)
    expect(submitted.body.data.status).toBe('PENDING_CUSTOMER')

    const approved = await approve(created.body.data.id)
    expect(approved.status).toBe(200)
    expect(approved.body.data).toMatchObject({ status: 'APPROVED', decisionVia: 'ON_BEHALF', decisionNote: 'Khách đồng ý qua Zalo lúc 9h ngày 14/12' })
    expect(approved.body.data.history.map((h) => h.action)).toEqual(['APPROVE', 'SUBMIT', 'CREATE'])

    const saved = await Contract.findByPk(contract.id)
    expect(saved.originalValue).toBe('15625000')
    expect(saved.currentValue).toBe('19500000')
    expect(await BoqItem.count({ where: { changeOrderId: created.body.data.id } })).toBe(2)

    const valueLog = await ActivityLog.findOne({ where: { entityType: 'CONTRACT', action: 'VALUE_CHANGE' } })
    expect(valueLog.details).toMatchObject({ code: 'PS-01', from: '15625000', to: '19500000' })
  })

  it('từ chối phải có lý do và không làm đổi giá trị hợp đồng', async () => {
    const order = await pendingOrder()
    expect((await api('post', `/change-orders/${order.id}/reject`, lead).send({ note: '' })).status).toBe(400)

    const rejected = await api('post', `/change-orders/${order.id}/reject`, lead).send({ note: 'Khách gọi điện: đơn giá tủ giày cao' })
    expect(rejected.body.data.status).toBe('REJECTED')
    expect((await Contract.findByPk(contract.id)).currentValue).toBe('15625000')
  })

  it('luồng trạng thái được giữ đúng', async () => {
    const draft = (await draftOrder()).body.data
    expect((await approve(draft.id)).status).toBe(409)

    await api('post', `/change-orders/${draft.id}/submit`, lead)
    expect((await api('patch', `/change-orders/${draft.id}`, lead).send({ title: 'Sửa sau khi gửi' })).status).toBe(409)
    expect((await api('post', `/change-orders/${draft.id}/approve`, deputy).send({})).status).toBe(400)

    expect((await approve(draft.id)).status).toBe(200)
    expect((await approve(draft.id)).status).toBe(409)
    expect((await api('post', `/change-orders/${draft.id}/cancel`, lead).send({})).status).toBe(409)
    expect((await Contract.findByPk(contract.id)).currentValue).toBe('19500000')
  })

  it('phiếu sau nhận số tiếp theo; hợp đồng chưa ký thì không lập phiếu', async () => {
    await draftOrder()
    expect((await draftOrder()).body.data.code).toBe('PS-02')

    const draftProject = await createProject({ name: 'Căn hộ Masteri' })
    await addMember(draftProject, lead, 'LEAD')
    const draftContract = (await api('post', `/projects/${draftProject.id}/contract`, lead).send({ code: 'HĐ-2026/020' })).body.data
    const res = await api('post', `/contracts/${draftContract.id}/change-orders`, lead).send({
      title: 'Thử', items: [{ name: 'Kệ', unit: 'bộ', quantity: '1', unitPrice: 1 }],
    })
    expect(res.status).toBe(409)
  })

  it('dòng phát sinh không được trỏ tới hạng mục của hợp đồng khác', async () => {
    const otherProject = await createProject({ name: 'Căn hộ Masteri' })
    await addMember(otherProject, lead, 'LEAD')
    const other = (await api('post', `/projects/${otherProject.id}/contract`, lead).send({ code: 'HĐ-2026/021' })).body.data
    const foreignItem = (await api('post', `/contracts/${other.id}/items`, lead).send(ceiling)).body.data

    const res = await draftOrder(lead, [{ boqItemId: foreignItem.id, name: 'Giảm', unit: 'm²', quantity: '-1', unitPrice: 1250000 }])
    expect(res.status).toBe(400)
  })

  it('thợ xem phiếu không có số tiền, không lập hay duyệt được', async () => {
    const order = await pendingOrder()
    const res = await api('get', `/change-orders/${order.id}`, worker)
    expect(res.status).toBe(200)
    expect(JSON.stringify(res.body.data)).not.toMatch(/unitPrice|amount|totalAmount|3875000|3500000/)

    expect((await draftOrder(worker)).status).toBe(403)
    expect((await approve(order.id, worker)).status).toBe(403)
  })

  it('Trưởng dự án khác đổi id trên URL không xem, không duyệt được', async () => {
    const order = await pendingOrder()
    expect((await api('get', `/change-orders/${order.id}`, otherLead)).status).toBe(403)
    expect((await api('get', `/contracts/${contract.id}/change-orders`, otherLead)).status).toBe(403)
    expect((await approve(order.id, otherLead)).status).toBe(403)
    expect((await draftOrder(otherLead)).status).toBe(403)
  })
})
