import { jest } from '@jest/globals'

// Storage giả: ghi lại tệp tải lên, ký URL không gọi Supabase thật.
jest.unstable_mockModule('../../src/config/supabase.js', () => ({
  supabase: {
    storage: {
      from: () => ({
        upload: async () => ({ error: null }),
        remove: async () => ({ error: null }),
        createSignedUrls: async (paths) => ({
          data: paths.map((p) => ({ path: p, signedUrl: `https://signed.test/${p}`, error: null })),
          error: null,
        }),
      }),
    },
  },
}))

const { default: request } = await import('supertest')
const { default: app } = await import('../../src/app.js')
const { Customer, Notification } = await import('../../src/models/index.js')
const { truncateAll, createUser, closeDb, tokenFor, createProject, addMember } = await import('../helpers/db.js')

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const PDF = Buffer.from('%PDF-1.4 ban ve')

describe('Bản thiết kế theo phiên bản', () => {
  let lead, designer, worker, account, otherAccount, project

  const createDesign = (user = designer) =>
    api('post', `/projects/${project.id}/designs`, user)
      .field('title', 'Mặt bằng tầng 1')
      .field('note', 'Bản đầu tiên')
      .attach('file', PDF, { filename: 'mat-bang.pdf', contentType: 'application/pdf' })
  const uploadVersion = (designId, user = designer) =>
    api('post', `/designs/${designId}/versions`, user)
      .field('note', 'Dời tủ bếp sang tường trái')
      .attach('file', PDF, { filename: 'mat-bang-v2.pdf', contentType: 'application/pdf' })

  beforeEach(async () => {
    await truncateAll()
    lead = await createUser({ email: 'truong.da@housef.vn', role: 'MANAGER' })
    designer = await createUser({ email: 'kts@housef.vn', department: 'DESIGN' })
    worker = await createUser({ email: 'tho@housef.vn' })
    const customer = await Customer.create({ name: 'Anh Tuấn' })
    const other = await Customer.create({ name: 'Chị Lan' })
    account = await createUser({ email: 'tuan@gmail.com', role: 'CUSTOMER', department: null, customerId: customer.id })
    otherAccount = await createUser({ email: 'lan@gmail.com', role: 'CUSTOMER', department: null, customerId: other.id })
    project = await createProject({ customerId: customer.id })
    await addMember(project, lead, 'LEAD')
    await addMember(project, designer, 'DESIGNER')
    await addMember(project, worker, 'WORKER')
  })

  afterAll(closeDb)

  it('người thiết kế tải bản vẽ, thợ chỉ xem; chỉ nhận ảnh và PDF', async () => {
    const created = await createDesign()
    expect(created.status).toBe(201)
    expect(created.body.data.versions).toHaveLength(1)
    expect(created.body.data.versions[0]).toMatchObject({ versionNo: 1, status: 'PENDING_CUSTOMER', fileName: 'mat-bang.pdf' })
    expect(created.body.data.versions[0].fileUrl).toMatch(/^https:\/\/signed\.test\/projects\//)

    expect((await createDesign(worker)).status).toBe(403)
    expect((await api('get', `/designs/${created.body.data.id}`, worker)).status).toBe(200)

    const word = await api('post', `/projects/${project.id}/designs`, designer)
      .field('title', 'Ghi chú')
      .attach('file', Buffer.from('doc'), { filename: 'a.docx', contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
    expect(word.status).toBe(400)
  })

  it('tải phiên bản mới thì phiên bản cũ đang chờ bị thay; chỉ phiên bản mới nhất được duyệt', async () => {
    const design = (await createDesign()).body.data
    const v2 = await uploadVersion(design.id)
    expect(v2.body.data.versions.map((v) => [v.versionNo, v.status])).toEqual([[2, 'PENDING_CUSTOMER'], [1, 'SUPERSEDED']])

    const v1Id = v2.body.data.versions[1].id
    expect((await api('post', `/portal/design-versions/${v1Id}/approve`, account).send({})).status).toBe(409)

    const list = await api('get', `/portal/projects/${project.id}/designs`, account)
    expect(list.body.data.designs[0].latestVersion).toMatchObject({ versionNo: 2, status: 'PENDING_CUSTOMER' })
    expect((await api('get', `/portal/projects/${project.id}`, account)).body.data.pendingDesigns).toBe(1)
  })

  it('khách duyệt thì khoá phiên bản, báo Trưởng dự án; tải phiên bản mới vẫn giữ bản đã duyệt', async () => {
    const design = (await createDesign()).body.data
    const versionId = design.versions[0].id

    const approved = await api('post', `/portal/design-versions/${versionId}/approve`, account).send({})
    expect(approved.status).toBe(200)
    expect(approved.body.data.versions[0]).toMatchObject({ status: 'APPROVED', decisionVia: 'CUSTOMER' })
    expect(JSON.stringify(approved.body.data)).not.toContain('uploader')
    expect(await Notification.count({ where: { userId: lead.id, type: 'DESIGN_DECIDED' } })).toBe(1)

    expect((await api('post', `/portal/design-versions/${versionId}/request-changes`, account).send({ note: 'Đổi màu' })).status).toBe(409)

    const v2 = await uploadVersion(design.id)
    expect(v2.body.data.versions.map((v) => v.status)).toEqual(['PENDING_CUSTOMER', 'APPROVED'])
  })

  it('khách yêu cầu sửa phải ghi ý kiến', async () => {
    const versionId = (await createDesign()).body.data.versions[0].id
    expect((await api('post', `/portal/design-versions/${versionId}/request-changes`, account).send({ note: '' })).status).toBe(400)
    const res = await api('post', `/portal/design-versions/${versionId}/request-changes`, account).send({ note: 'Bếp rộng thêm 20 cm' })
    expect(res.body.data.versions[0]).toMatchObject({ status: 'CHANGES_REQUESTED', decisionNote: 'Bếp rộng thêm 20 cm' })
  })

  it('Trưởng dự án ghi nhận thay khách (bắt buộc ghi cách khách trả lời); người thiết kế, thợ thì không', async () => {
    const design = (await createDesign()).body.data
    const versionId = design.versions[0].id

    expect((await api('post', `/design-versions/${versionId}/approve`, designer).field('note', 'Khách đồng ý qua Zalo')).status).toBe(403)
    expect((await api('post', `/design-versions/${versionId}/approve`, lead).field('note', '')).status).toBe(400)

    const res = await api('post', `/design-versions/${versionId}/approve`, lead)
      .field('note', 'Khách đồng ý qua Zalo')
      .attach('evidence', Buffer.from('89504e470d0a1a0a', 'hex'), { filename: 'zalo.png', contentType: 'image/png' })
    expect(res.status).toBe(200)
    expect(res.body.data.versions[0]).toMatchObject({ status: 'APPROVED', decisionVia: 'ON_BEHALF', decisionNote: 'Khách đồng ý qua Zalo' })
    expect(res.body.data.versions[0].decisionEvidenceUrl).toMatch(/^https:\/\/signed\.test\//)
    expect(res.body.data.history[0]).toMatchObject({ action: 'APPROVE', details: { via: 'ON_BEHALF' } })

    const customerView = await api('get', `/portal/designs/${design.id}`, account)
    expect(JSON.stringify(customerView.body.data)).not.toContain('decisionEvidence')
  })

  it('khách khác nhận 404; khách không gọi được API nội bộ', async () => {
    const design = (await createDesign()).body.data
    const versionId = design.versions[0].id
    for (const [method, url] of [
      ['get', `/portal/designs/${design.id}`],
      ['get', `/portal/projects/${project.id}/designs`],
      ['post', `/portal/design-versions/${versionId}/approve`],
    ]) {
      const res = await api(method, url, otherAccount).send({})
      expect([url, res.status]).toEqual([url, 404])
    }
    expect((await api('get', `/designs/${design.id}`, account)).status).toBe(403)
  })
})
