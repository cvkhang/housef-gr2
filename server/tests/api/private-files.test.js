import { jest } from '@jest/globals'

// Test không gọi Supabase thật: thay client Storage bằng bản giả ghi lại các lần gọi.
// Phần còn lại (route, service, storage.service, CSDL) chạy thật.
const uploads = []
const signCalls = []
const storageBucket = (bucket) => ({
  upload: async (filePath) => {
    uploads.push({ bucket, filePath })
    return { error: null }
  },
  remove: async () => ({ error: null }),
  createSignedUrls: async (paths, expiresIn) => {
    signCalls.push({ bucket, paths, expiresIn })
    return { data: paths.map((p) => ({ path: p, signedUrl: `https://signed.test/${p}?ttl=${expiresIn}`, error: null })), error: null }
  },
})
jest.unstable_mockModule('../../src/config/supabase.js', () => ({
  supabase: { storage: { from: storageBucket } },
}))

const { default: request } = await import('supertest')
const { default: app } = await import('../../src/app.js')
const { ChangeOrder, TaskEvidence } = await import('../../src/models/index.js')
const { truncateAll, createUser, closeDb, tokenFor, createProject, addMember, createTask } = await import('../helpers/db.js')

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const PNG = Buffer.from('89504e470d0a1a0a', 'hex')

describe('Tệp riêng tư: CSDL lưu đường dẫn, API trả URL ký có hạn', () => {
  let lead, worker, project

  beforeEach(async () => {
    await truncateAll()
    uploads.length = 0
    signCalls.length = 0
    lead = await createUser({ email: 'truong.da@housef.vn', role: 'MANAGER' })
    worker = await createUser({ email: 'tho@housef.vn' })
    project = await createProject()
    await addMember(project, lead, 'LEAD')
    await addMember(project, worker, 'WORKER')
  })

  afterAll(closeDb)

  it('minh chứng tải lên bucket riêng tư, CSDL không còn URL công khai, chi tiết công việc trả URL ký 1 giờ', async () => {
    const task = await createTask(project, { assigneeId: worker.id })

    const res = await api('post', `/tasks/${task.id}/evidences`, worker).attach('files', PNG, { filename: 'tran.png', contentType: 'image/png' })
    expect(res.status).toBe(201)
    expect(uploads).toEqual([{ bucket: 'housef-private', filePath: expect.stringMatching(new RegExp(`^tasks/${task.id}/[0-9a-f-]+\\.png$`)) }])

    const saved = await TaskEvidence.findOne({ where: { taskId: task.id } })
    expect(saved.filePath).toBe(uploads[0].filePath)
    expect(saved.filePath).not.toMatch(/^https?:/)

    const detail = await api('get', `/tasks/${task.id}`, lead)
    expect(detail.status).toBe(200)
    const [evidence] = detail.body.data.evidences
    expect(evidence.fileUrl).toBe(`https://signed.test/${saved.filePath}?ttl=3600`)
    expect(evidence).not.toHaveProperty('filePath')
    expect(signCalls.every((c) => c.bucket === 'housef-private' && c.expiresIn === 3600)).toBe(true)
  })

  it('ảnh bằng chứng phát sinh: Trưởng dự án nhận URL ký, thợ không nhận', async () => {
    const contract = (await api('post', `/projects/${project.id}/contract`, lead).send({ code: 'HĐ-2026/012' })).body.data
    await api('post', `/contracts/${contract.id}/items`, lead).send({ name: 'Trần thạch cao', unit: 'm²', quantity: '10', unitPrice: 1000000 })
    await api('post', `/contracts/${contract.id}/sign`, lead).send({ signedDate: '2026-12-01' })
    const order = (await api('post', `/contracts/${contract.id}/change-orders`, lead).send({
      title: 'Thêm tủ giày', items: [{ name: 'Tủ giày', unit: 'bộ', quantity: '1', unitPrice: 3500000 }],
    })).body.data
    await api('post', `/change-orders/${order.id}/submit`, lead)

    const approved = await api('post', `/change-orders/${order.id}/approve`, lead)
      .field('note', 'Khách nhắn Zalo đồng ý')
      .attach('evidence', PNG, { filename: 'zalo.png', contentType: 'image/png' })
    expect(approved.status).toBe(200)

    const saved = await ChangeOrder.findByPk(order.id)
    expect(saved.decisionEvidencePath).toMatch(new RegExp(`^change-orders/${order.id}/[0-9a-f-]+\\.png$`))
    expect(approved.body.data.decisionEvidenceUrl).toBe(`https://signed.test/${saved.decisionEvidencePath}?ttl=3600`)

    const asWorker = await api('get', `/change-orders/${order.id}`, worker)
    expect(asWorker.status).toBe(200)
    expect(asWorker.body.data).not.toHaveProperty('decisionEvidenceUrl')
    expect(asWorker.body.data).not.toHaveProperty('decisionEvidencePath')
  })
})
