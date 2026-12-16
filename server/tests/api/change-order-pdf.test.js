import { jest } from '@jest/globals'

// Jest trên Node 22 không nạp được pdfmake 0.3 (fontkit là ES module), nên thay hàm dựng PDF bằng hàm giả
// và kiểm tra nội dung phiếu mà server đưa cho pdfmake. Bản PDF thật đã được kiểm bằng tay khi chạy server.
const renderPdf = jest.fn(async () => Buffer.from('%PDF-test'))
jest.unstable_mockModule('../../src/services/pdf.service.js', () => ({ renderPdf }))

const { default: request } = await import('supertest')
const { default: app } = await import('../../src/app.js')
const { truncateAll, createUser, closeDb, tokenFor, createProject, addMember } = await import('../helpers/db.js')

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

// Gom mọi chuỗi chữ trong định nghĩa tài liệu của pdfmake để tìm nội dung.
const textOf = (node) => {
  if (typeof node === 'string') return node
  if (Array.isArray(node)) return node.map(textOf).join(' ')
  if (node && typeof node === 'object') return Object.values(node).map(textOf).join(' ')
  return ''
}

describe('In PDF phiếu phát sinh', () => {
  let lead, worker, otherLead, order

  beforeEach(async () => {
    await truncateAll()
    renderPdf.mockClear()
    lead = await createUser({ email: 'truong.da@housef.vn', role: 'MANAGER' })
    worker = await createUser({ email: 'tho@housef.vn' })
    otherLead = await createUser({ email: 'truong.da.khac@housef.vn', role: 'MANAGER' })
    const project = await createProject()
    await addMember(project, lead, 'LEAD')
    await addMember(project, worker, 'WORKER')
    const otherProject = await createProject({ name: 'Nhà phố Long Biên' })
    await addMember(otherProject, otherLead, 'LEAD')

    const contract = (await api('post', `/projects/${project.id}/contract`, lead).send({ code: 'HĐ-2026/012' })).body.data
    await api('post', `/contracts/${contract.id}/items`, lead)
      .send({ name: 'Trần thạch cao phẳng', unit: 'm²', quantity: '10', unitPrice: 1000000 })
    await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-01' })
    order = (await api('post', `/contracts/${contract.id}/change-orders`, lead).send({
      title: 'Thêm tủ giày sảnh',
      items: [{ groupName: 'Sảnh', name: 'Tủ giày âm tường', unit: 'bộ', quantity: '2', unitPrice: 3500000 }],
    })).body.data
    await api('post', `/change-orders/${order.id}/submit`, lead)
    await api('post', `/change-orders/${order.id}/approve`, lead).send({ note: 'Khách nhắn Zalo đồng ý' })
  })

  afterAll(closeDb)

  it('quản lý tải được PDF có tổng tiền, bằng chữ và giá trị hợp đồng trước/sau', async () => {
    const res = await api('get', `/change-orders/${order.id}/pdf`, lead)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toBe('application/pdf')
    expect(res.headers['content-disposition']).toContain('PS-01_HD-2026-012.pdf')

    const text = textOf(renderPdf.mock.calls[0][0].content)
    expect(text).toContain('HouseF (giả định)')
    expect(text).toContain('MST 0000000000')
    expect(text).toContain('PHIẾU PHÁT SINH')
    expect(text).toContain('Tủ giày âm tường')
    expect(text).toContain('7.000.000')
    expect(text).toContain('Bảy triệu đồng')
    expect(text).toContain('10.000.000 đ')
    expect(text).toContain('17.000.000 đ')
    expect(text).toContain('ghi nhận thay khách')
    expect(text).not.toMatch(/VAT|thuế/i)
  })

  it('thợ và Trưởng dự án khác không in được', async () => {
    expect((await api('get', `/change-orders/${order.id}/pdf`, worker)).status).toBe(403)
    expect((await api('get', `/change-orders/${order.id}/pdf`, otherLead)).status).toBe(403)
    expect(renderPdf).not.toHaveBeenCalled()
  })
})
