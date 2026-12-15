
import { jest } from '@jest/globals'
import request from 'supertest'

jest.unstable_mockModule('../../src/config/supabase.js', () => ({
  supabase: { storage: { from: () => ({
    upload: async () => ({ error: null }),
    remove: async () => ({ error: null }),
    createSignedUrls: async (paths) => ({ data: paths.map((path) => ({ path, signedUrl: 'https://signed.test/' + path })), error: null }),
  }) } },
}))

const { default: app } = await import('../../src/app.js')
const { Acceptance, Contract, Customer, Task, TaskReview } = await import('../../src/models/index.js')
const { addMember, closeDb, createProject, createTask, createUser, tokenFor, truncateAll } = await import('../helpers/db.js')
const api = (method, url, user) => request(app)[method]('/api/v1' + url).set('Authorization', 'Bearer ' + tokenFor(user))
const photo = Buffer.from([255, 216, 255])

describe('Bảo hành sau bàn giao', () => {
  let project, lead, worker, customer, otherCustomer, outsider, accepted, draft
  const path = (projectId = project.id, portal = false) => (portal ? '/portal' : '') + '/projects/' + projectId + '/warranty'
  const create = (user = customer, projectId = project.id) => api('post', path(projectId, true), user)
    .field('title', 'Cánh tủ kẹt').field('location', 'Tủ bếp').field('description', 'Cánh tủ đóng không khít')
  const send = (user, projectId) => create(user, projectId).attach('photo', photo, { filename: 'loi.jpg', contentType: 'image/jpeg' })
  const open = (id = accepted.id, user = lead) => api('post', path() + '/handover', user).send({ acceptanceId: id })
  const assign = (id, assigneeId = worker.id, user = lead) =>
    api('post', path() + '/' + id + '/assign', user).send({ assigneeId, dueDate: '2026-12-21' })
  const move = (id, status, user) => api('patch', '/tasks/' + id + '/status', user).send({ status })
  const upload = (id) => api('post', '/tasks/' + id + '/evidences', worker)
    .attach('files', photo, { filename: 'sua.jpg', contentType: 'image/jpeg' })
  const review = (id, fields) => api('post', '/tasks/' + id + '/reviews', lead).send(fields)
  const detail = (id, user = customer) => api('get', path(project.id, true) + '/' + id, user)

  const makeAcceptance = async (projectId, code, task, status) => {
    const contract = await Contract.create({
      projectId, code, status: 'SIGNED', signedDate: '2026-12-10', originalValue: '1000000', currentValue: '1000000', createdBy: lead.id,
    })
    return Acceptance.create({
      contractId: contract.id, title: 'Bàn giao', status, tasks: [{ id: task.id, title: task.title }],
      confirmedAt: status === 'CONFIRMED' ? new Date() : null, createdBy: lead.id,
    })
  }

  beforeEach(async () => {
    await truncateAll()
    const record = await Customer.create({ name: 'Khách bảo hành' })
    const other = await Customer.create({ name: 'Khách khác' })
    const users = await Promise.all([
      createUser({ email: 'lead@housef.test', role: 'MANAGER' }),
      createUser({ email: 'worker@housef.test' }),
      createUser({ email: 'customer@housef.test', role: 'CUSTOMER', customerId: record.id, department: null }),
      createUser({ email: 'different@housef.test', role: 'CUSTOMER', customerId: other.id, department: null }),
      createUser({ email: 'outside@housef.test', role: 'MANAGER' }),
    ])
    ;[lead, worker, customer, otherCustomer, outsider] = users
    project = await createProject({ customerId: record.id })
    const task = await createTask(project, { status: 'DONE' })
    accepted = await makeAcceptance(project.id, 'BH-01', task, 'CONFIRMED')
    draft = await Acceptance.create({
      contractId: accepted.contractId, title: 'Chưa duyệt', tasks: [{ id: task.id, title: task.title }],
      createdBy: lead.id,
    })
    await Promise.all([addMember(project, lead, 'LEAD'), addMember(project, worker)])
  })

  afterAll(closeDb)

  it('chỉ mở bằng nghiệm thu đã xác nhận cùng dự án, khách gửi ảnh riêng tư sau bàn giao', async () => {
    expect((await send()).status).toBe(409)
    expect((await open(accepted.id, outsider)).status).toBe(403)
    expect((await open(draft.id)).status).toBe(422)
    const otherProject = await createProject()
    const otherTask = await createTask(otherProject, { status: 'DONE' })
    const foreign = await makeAcceptance(otherProject.id, 'BH-02', otherTask, 'CONFIRMED')
    expect((await open(foreign.id)).status).toBe(422)
    const options = await api('get', path() + '/handover-options', lead)
    expect(options.body.data.acceptances.map(({ id }) => id)).toEqual([accepted.id])
    expect((await open()).status).toBe(200)
    expect((await open()).status).toBe(409)
    expect((await create().attach('photo', photo, { filename: 'a.pdf', contentType: 'application/pdf' })).status).toBe(400)
    expect((await create()).status).toBe(400)
    expect((await send(otherCustomer)).status).toBe(404)
    const sent = await send()
    expect(sent.status).toBe(201)
    const { id } = sent.body.data
    expect((await detail(id, otherCustomer)).status).toBe(404)
    const result = (await detail(id)).body.data
    expect(result.request).toMatchObject({ status: 'PENDING', location: 'Tủ bếp' })
    expect(result.request.fileUrl).toMatch(/^https:\/\/signed\.test\/projects\//)
    expect(result.request).not.toHaveProperty('filePath')
    expect((await api('get', path(project.id, true), customer)).body.data.requests[0].status).toBe('PENDING')
  })

  it('giao một việc, hủy để giao lại, duyệt đúng vòng minh chứng rồi đóng yêu cầu', async () => {
    await open()
    const { id } = (await send()).body.data
    expect((await assign(id, outsider.id)).status).toBe(422)
    expect((await assign(id, worker.id, outsider)).status).toBe(403)
    const assignments = await Promise.all([assign(id), assign(id)])
    expect(assignments.map(({ status }) => status).sort()).toEqual([201, 409])
    const first = assignments.find(({ status }) => status === 201).body.data.taskId
    expect(await Task.count({ where: { warrantyRequestId: id } })).toBe(1)
    expect((await api('get', '/tasks/' + first, worker)).body.data.warranty.fileUrl).toContain('/warranty/')
    expect((await api('delete', '/tasks/' + first, lead)).status).toBe(409)
    expect((await move(first, 'DONE', lead)).status).toBe(409)
    expect((await move(first, 'CANCELLED', worker)).status).toBe(403)
    expect((await move(first, 'CANCELLED', lead)).status).toBe(200)
    expect((await detail(id)).body.data.request.status).toBe('PENDING')
    expect((await move(first, 'IN_PROGRESS', worker)).status).toBe(409)

    const second = (await assign(id)).body.data.taskId
    expect(second).not.toBe(first)
    expect((await detail(id)).body.data.request.status).toBe('IN_PROGRESS')
    const began = await move(second, 'IN_PROGRESS', worker)
    expect(began.status).toBe(200)
    expect((await move(second, 'PENDING_REVIEW', worker)).status).toBe(400)
    const uploaded = await upload(second)
    expect(uploaded.status).toBe(201)
    expect((await api('patch', '/evidences/' + uploaded.body.data[0].id + '/visibility', lead)
      .send({ hiddenFromCustomer: false })).status).toBe(409)
    expect((await move(second, 'PENDING_REVIEW', worker)).status).toBe(200)
    expect((await review(second, { verdict: 'REJECTED', comment: 'Căn lại bản lề' })).status).toBe(201)
    expect((await move(second, 'PENDING_REVIEW', worker)).status).toBe(400)
    expect((await upload(second)).status).toBe(201)
    expect((await move(second, 'PENDING_REVIEW', worker)).status).toBe(200)

    const approvals = await Promise.all([
      review(second, { verdict: 'APPROVED', qualityScore: 5, evidenceScore: 5 }),
      review(second, { verdict: 'APPROVED', qualityScore: 5, evidenceScore: 5 }),
    ])
    expect(approvals.map(({ status }) => status).sort()).toEqual([201, 400])
    expect(await TaskReview.count({ where: { taskId: second } })).toBe(2)
    const result = (await detail(id)).body.data
    expect(result.request.status).toBe('RESOLVED')
    expect(result.request).not.toHaveProperty('task')
    expect(result.history.map(({ action }) => action)).toEqual(['RESOLVE', 'ASSIGN', 'RETURN_TO_QUEUE', 'ASSIGN', 'CREATE'])
    expect((await assign(id)).status).toBe(409)

    const progress = await api('get', '/portal/projects/' + project.id, customer)
    expect(progress.body.data.tasks).toMatchObject({ total: 1, done: 1 })
    const photos = await api('get', '/portal/projects/' + project.id + '/photos', customer)
    expect(photos.body.data.photos).toEqual([])
    expect((await api('get', '/activity-logs?entityType=WARRANTY_REQUEST', outsider)).body.data.total).toBe(0)
    expect((await api('get', '/activity-logs?entityType=TASK&entityId=' + second, outsider)).body.data.total).toBe(0)
  })

  it('lưu lý do từ chối và giới hạn thông tin công việc trong dự án', async () => {
    await open()
    const { id } = (await send()).body.data
    const reject = (note) => api('post', path() + '/' + id + '/reject', lead).send({ note })
    expect((await reject('')).status).toBe(400)
    expect((await reject('Đã hết thời hạn theo hợp đồng')).status).toBe(200)
    expect((await assign(id)).status).toBe(409)
    const result = (await detail(id)).body.data
    expect(result.request.status).toBe('REJECTED')
    expect(result.history[0].note).toBe('Đã hết thời hạn theo hợp đồng')
    expect((await api('get', path(), worker)).status).toBe(403)
  })

  it('cho Phó dự án mang vai trò STAFF sửa và duyệt việc bảo hành theo quyền dự án', async () => {
    const deputy = await createUser({ email: 'deputy@housef.test' })
    await addMember(project, deputy, 'DEPUTY')
    expect((await open(accepted.id, deputy)).status).toBe(200)
    const { id } = (await send()).body.data
    const { taskId } = (await assign(id, worker.id, deputy)).body.data
    const regular = await createTask(project, { status: 'PENDING_REVIEW' })
    const fields = { verdict: 'APPROVED', qualityScore: 5, evidenceScore: 5 }
    expect((await api('patch', '/tasks/' + regular.id, deputy).send({ title: 'Đổi tên' })).status).toBe(403)
    expect((await api('post', '/tasks/' + regular.id + '/reviews', deputy).send(fields)).status).toBe(403)
    expect((await api('patch', '/tasks/' + taskId, deputy).send({ dueDate: '2026-12-22' })).status).toBe(200)
    expect((await api('patch', '/tasks/' + taskId, worker).send({ title: 'Đổi tên' })).status).toBe(403)
    expect((await move(taskId, 'IN_PROGRESS', worker)).status).toBe(200)
    expect((await upload(taskId)).status).toBe(201)
    expect((await move(taskId, 'PENDING_REVIEW', worker)).status).toBe(200)
    expect((await api('post', '/tasks/' + taskId + '/reviews', deputy).send(fields)).status).toBe(201)
    expect((await detail(id)).body.data.request.status).toBe('RESOLVED')
  })
})
