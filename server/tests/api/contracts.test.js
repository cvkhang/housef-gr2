import request from 'supertest'
import app from '../../src/app.js'
import { Contract } from '../../src/models/index.js'
import {
  truncateAll, createUser, closeDb, tokenFor, createProject, addMember,
} from '../helpers/db.js'

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const ceiling = { groupName: 'Phòng khách', name: 'Trần thạch cao phẳng', unit: 'm²', quantity: '12.5', unitPrice: 1250000 }
const cabinet = { groupName: 'Bếp', name: 'Tủ bếp trên acrylic', unit: 'md', quantity: '3.2', unitPrice: 4800000 }

describe('Hợp đồng và dự toán', () => {
  let lead, deputy, worker, bod, otherLead, project

  const createContract = () => api('post', `/projects/${project.id}/contract`, lead).send({ code: 'HĐ-2026/012' })
  const addItem = (contractId, item, user = lead) => api('post', `/contracts/${contractId}/items`, user).send(item)

  beforeEach(async () => {
    await truncateAll()
    lead = await createUser({ email: 'truong.da@housef.vn', role: 'MANAGER' })
    deputy = await createUser({ email: 'pho.da@housef.vn' })
    worker = await createUser({ email: 'tho@housef.vn' })
    bod = await createUser({ email: 'giamdoc@housef.vn', role: 'BOD' })
    otherLead = await createUser({ email: 'truong.da.khac@housef.vn', role: 'MANAGER' })
    project = await createProject()
    await addMember(project, lead, 'LEAD')
    await addMember(project, deputy, 'DEPUTY')
    await addMember(project, worker, 'WORKER')
    const otherProject = await createProject({ name: 'Nhà phố Long Biên' })
    await addMember(otherProject, otherLead, 'LEAD')
  })

  afterAll(closeDb)

  it('thành tiền = khối lượng × đơn giá do CSDL tính, tổng dự toán đúng tới đồng', async () => {
    const contract = (await createContract()).body.data
    expect(contract.status).toBe('DRAFT')

    const item = await addItem(contract.id, ceiling)
    expect(item.status).toBe(201)
    expect(item.body.data.amount).toBe('15625000')
    await addItem(contract.id, cabinet)

    const res = await api('get', `/projects/${project.id}/contract`, lead)
    expect(res.status).toBe(200)
    expect(res.body.data.contract.items).toHaveLength(2)
    expect(res.body.data.contract.estimateTotal).toBe('30985000')
  })

  it('ký hợp đồng chốt giá trị ký và khoá dự toán gốc', async () => {
    const contract = (await createContract()).body.data
    const item = (await addItem(contract.id, ceiling)).body.data

    const signed = await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-14' })
    expect(signed.status).toBe(200)
    expect(signed.body.data.status).toBe('SIGNED')
    expect(signed.body.data.originalValue).toBe('15625000')
    expect(signed.body.data.currentValue).toBe('15625000')

    expect((await addItem(contract.id, cabinet)).status).toBe(409)
    expect((await api('patch', `/boq-items/${item.id}`, lead).send({ unitPrice: 1 })).status).toBe(409)
    expect((await api('delete', `/boq-items/${item.id}`, lead)).status).toBe(409)
    expect((await api('delete', `/contracts/${contract.id}`, lead)).status).toBe(409)
    expect((await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-15' })).status).toBe(409)
  })

  it('chỉ Trưởng dự án ký được, và không ký hợp đồng chưa có hạng mục', async () => {
    const contract = (await createContract()).body.data
    expect((await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-14' })).status).toBe(400)
    await addItem(contract.id, ceiling, deputy)
    expect((await api('post', `/contracts/${contract.id}/sign`, deputy).send({ signedDate: '2026-12-14' })).status).toBe(403)
  })

  it('thợ thấy hạng mục và khối lượng nhưng API không trả về số tiền nào', async () => {
    const contract = (await createContract()).body.data
    await addItem(contract.id, ceiling)
    await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-14' })

    const res = await api('get', `/projects/${project.id}/contract`, worker)
    expect(res.status).toBe(200)
    const body = res.body.data.contract
    expect(body.items[0]).toMatchObject({ name: ceiling.name, unit: 'm²', quantity: '12.50' })
    expect(JSON.stringify(body)).not.toMatch(/unitPrice|amount|originalValue|currentValue|estimateTotal|15625000|1250000/)
    expect(body.permissions).toEqual({ canViewFinance: false, canManage: false, canSign: false })
    expect((await addItem(contract.id, cabinet, worker)).status).toBe(403)
  })

  it('thợ không nhận được ngân sách, chi phí thực tế của dự án; Trưởng dự án thì có', async () => {
    await project.update({ budget: 950000000, actualCost: 120000000 })

    const detail = await api('get', `/projects/${project.id}`, worker)
    expect(detail.status).toBe(200)
    expect(detail.body.data).not.toHaveProperty('budget')
    expect(detail.body.data).not.toHaveProperty('actualCost')
    const list = await api('get', '/projects', worker)
    expect(list.body.data.projects[0]).not.toHaveProperty('budget')

    expect((await api('get', `/projects/${project.id}`, lead)).body.data.budget).toBe('950000000')
  })

  it('BOD xem được số tiền nhưng không sửa được dự toán', async () => {
    const contract = (await createContract()).body.data
    await addItem(contract.id, ceiling)
    const res = await api('get', `/projects/${project.id}/contract`, bod)
    expect(res.body.data.contract.estimateTotal).toBe('15625000')
    expect((await addItem(contract.id, cabinet, bod)).status).toBe(403)
  })

  it('Trưởng dự án khác đổi id trên URL không xem, không sửa được', async () => {
    const contract = (await createContract()).body.data
    const item = (await addItem(contract.id, ceiling)).body.data

    expect((await api('get', `/projects/${project.id}/contract`, otherLead)).status).toBe(403)
    expect((await addItem(contract.id, cabinet, otherLead)).status).toBe(403)
    expect((await api('patch', `/boq-items/${item.id}`, otherLead).send({ unitPrice: 1 })).status).toBe(403)
    expect((await api('patch', `/contracts/${contract.id}`, otherLead).send({ notes: 'sửa' })).status).toBe(403)
    expect((await api('post', `/contracts/${contract.id}/sign`, otherLead).send({ signedDate: '2026-12-14' })).status).toBe(403)
  })

  it('mỗi dự án chỉ có một hợp đồng', async () => {
    await createContract()
    const second = await api('post', `/projects/${project.id}/contract`, lead).send({ code: 'HĐ-2026/013' })
    expect(second.status).toBe(409)
    expect(await Contract.count()).toBe(1)
  })

  it('khối lượng bằng 0 hoặc đơn giá âm bị từ chối', async () => {
    const contract = (await createContract()).body.data
    const res = await addItem(contract.id, { ...ceiling, quantity: '0', unitPrice: -5 })
    expect(res.status).toBe(400)
    expect(res.body.error.details.map((d) => d.field)).toEqual(expect.arrayContaining(['quantity', 'unitPrice']))
  })

  it('danh sách hợp đồng chỉ gồm dự án mình được xem tiền, có tổng dự toán và số phiếu chờ duyệt', async () => {
    const contract = (await createContract()).body.data
    await addItem(contract.id, ceiling)
    const otherProject = await createProject({ name: 'Căn hộ Ecopark' })
    await addMember(otherProject, otherLead, 'LEAD')
    await api('post', `/projects/${otherProject.id}/contract`, otherLead).send({ code: 'HĐ-2026/020' })

    const mine = await api('get', '/contracts', lead)
    expect(mine.status).toBe(200)
    expect(mine.body.data.total).toBe(1)
    expect(mine.body.data.contracts[0]).toMatchObject({
      code: 'HĐ-2026/012', estimateTotal: '15625000', pendingChangeOrders: 0, project: { id: project.id },
    })

    expect((await api('get', '/contracts', bod)).body.data.total).toBe(2)
    expect((await api('get', '/contracts', worker)).body.data.total).toBe(0)
    expect((await api('get', '/contracts?search=ecopark', bod)).body.data.contracts.map((c) => c.code)).toEqual(['HĐ-2026/020'])
    expect((await api('get', '/contracts?status=SIGNED', bod)).body.data.total).toBe(0)
  })
})
