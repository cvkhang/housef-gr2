import { jest } from '@jest/globals'

// Storage giả: ký URL không gọi Supabase thật.
jest.unstable_mockModule('../../src/config/supabase.js', () => ({
  supabase: {
    storage: {
      from: () => ({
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
const { Customer, TaskEvidence } = await import('../../src/models/index.js')
const { truncateAll, createUser, closeDb, tokenFor, createProject, addMember, createTask } = await import('../helpers/db.js')

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

const evidence = (task, uploader, attrs = {}) =>
  TaskEvidence.create({
    taskId: task.id,
    filePath: `tasks/${task.id}/${Math.random().toString(36).slice(2)}.jpg`,
    fileType: 'image/jpeg',
    fileName: 'anh.jpg',
    fileSize: 1000,
    uploadedBy: uploader.id,
    ...attrs,
  })

describe('Cổng khách hàng', () => {
  let lead, worker, customerA, customerB, accountA, accountB, projectA, projectB

  beforeEach(async () => {
    await truncateAll()
    lead = await createUser({ email: 'truong.da@housef.vn', role: 'MANAGER', phone: '0901234567' })
    worker = await createUser({ email: 'tho@housef.vn', fullName: 'Thợ Nguyễn Văn Bình' })
    customerA = await Customer.create({ name: 'Anh Tuấn' })
    customerB = await Customer.create({ name: 'Chị Lan' })
    accountA = await createUser({ email: 'tuan@gmail.com', role: 'CUSTOMER', department: null, customerId: customerA.id })
    accountB = await createUser({ email: 'lan@gmail.com', role: 'CUSTOMER', department: null, customerId: customerB.id })
    projectA = await createProject({ name: 'Căn hộ anh Tuấn', customerId: customerA.id, budget: 900000000, actualCost: 500000000, notes: 'Khách khó tính' })
    projectB = await createProject({ name: 'Nhà phố chị Lan', customerId: customerB.id })
    await addMember(projectA, lead, 'LEAD')
    await addMember(projectA, worker, 'WORKER')
  })

  afterAll(closeDb)

  it('khách chỉ thấy dự án của mình, không lộ ngân sách, chi phí, ghi chú, tên thợ', async () => {
    await createTask(projectA, { title: 'Ốp gỗ phòng khách', status: 'DONE', assigneeId: worker.id })
    await createTask(projectA, { title: 'Lắp tủ bếp', status: 'IN_PROGRESS', assigneeId: worker.id })
    await createTask(projectA, { title: 'Việc đã huỷ', status: 'CANCELLED' })

    const list = await api('get', '/portal/projects', accountA)
    expect(list.status).toBe(200)
    expect(list.body.data.map((p) => p.name)).toEqual(['Căn hộ anh Tuấn'])
    expect(list.body.data[0].tasks).toMatchObject({ total: 2, done: 1 })

    const detail = await api('get', `/portal/projects/${projectA.id}`, accountA)
    expect(detail.status).toBe(200)
    expect(detail.body.data.contact).toMatchObject({ fullName: lead.fullName, phone: '0901234567' })

    const tasks = await api('get', `/portal/projects/${projectA.id}/tasks`, accountA)
    expect(tasks.body.data.total).toBe(2)

    const body = JSON.stringify([detail.body, tasks.body])
    for (const secret of ['budget', 'actualCost', 'Khách khó tính', 'assignee', 'Thợ Nguyễn Văn Bình', 'tho@housef.vn']) {
      expect(body).not.toContain(secret)
    }
  })

  it('đổi id sang dự án của khách khác thì 404', async () => {
    for (const url of [`/portal/projects/${projectB.id}`, `/portal/projects/${projectB.id}/tasks`, `/portal/projects/${projectB.id}/photos`]) {
      const res = await api('get', url, accountA)
      expect([url, res.status]).toEqual([url, 404])
    }
    expect((await api('get', `/portal/projects/${projectB.id}`, accountB)).status).toBe(200)
  })

  it('nhân viên không dùng được cổng; khách còn mật khẩu tạm bị chặn', async () => {
    expect((await api('get', '/portal/projects', lead)).status).toBe(403)

    const temp = await createUser({ email: 'moi@gmail.com', role: 'CUSTOMER', department: null, customerId: (await Customer.create({ name: 'Khách mới' })).id, mustChangePassword: true })
    const res = await api('get', '/portal/projects', temp)
    expect(res.status).toBe(403)
    expect(res.body.error.code).toBe('PASSWORD_CHANGE_REQUIRED')
  })

  it('ảnh: chỉ jpg/png của việc đã duyệt, đúng vòng được duyệt, trừ ảnh bị ẩn', async () => {
    const done = await createTask(projectA, { title: 'Ốp gỗ phòng khách', status: 'DONE', rejectionCount: 1 })
    const doing = await createTask(projectA, { title: 'Lắp tủ bếp', status: 'IN_PROGRESS' })
    const shown = await evidence(done, worker, { submissionRound: 2, fileName: 'duoc-duyet.jpg' })
    await evidence(done, worker, { submissionRound: 1, fileName: 'vong-bi-tra-lai.jpg' })
    await evidence(done, worker, { submissionRound: 2, fileType: 'application/pdf', fileName: 'bien-ban.pdf' })
    await evidence(done, worker, { submissionRound: 2, fileName: 'bi-an.jpg', hiddenFromCustomer: true })
    await evidence(doing, worker, { fileName: 'chua-duyet.jpg' })

    const res = await api('get', `/portal/projects/${projectA.id}/photos`, accountA)
    expect(res.status).toBe(200)
    expect(res.body.data.photos.map((p) => p.fileName)).toEqual(['duoc-duyet.jpg'])
    expect(res.body.data.photos[0].fileUrl).toBe(`https://signed.test/${shown.filePath}`)
    expect(res.body.data.photos[0].task.title).toBe('Ốp gỗ phòng khách')
    expect(JSON.stringify(res.body)).not.toContain('uploadedBy')
  })

  it('Trưởng dự án ẩn ảnh khỏi khách; thợ không ẩn được', async () => {
    const done = await createTask(projectA, { status: 'DONE' })
    const photo = await evidence(done, worker)

    expect((await api('patch', `/evidences/${photo.id}/visibility`, worker).send({ hiddenFromCustomer: true })).status).toBe(403)
    const res = await api('patch', `/evidences/${photo.id}/visibility`, lead).send({ hiddenFromCustomer: true })
    expect(res.status).toBe(200)

    const photos = await api('get', `/portal/projects/${projectA.id}/photos`, accountA)
    expect(photos.body.data.total).toBe(0)
  })
})
