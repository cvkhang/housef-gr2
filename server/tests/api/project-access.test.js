import request from 'supertest'
import app from '../../src/app.js'
import { Task, Project } from '../../src/models/index.js'
import {
  truncateAll, createUser, closeDb, tokenFor, createProject, addMember, createTask,
} from '../helpers/db.js'

const api = (method, url, user) =>
  request(app)[method](`/api/v1${url}`).set('Authorization', `Bearer ${tokenFor(user)}`)

describe('Quyền truy cập theo dự án', () => {
  let worker, outsider, manager, project, task

  beforeEach(async () => {
    await truncateAll()
    worker = await createUser({ email: 'tho@housef.vn' })
    outsider = await createUser({ email: 'nguoi.ngoai@housef.vn' })
    manager = await createUser({ email: 'quanly@housef.vn', role: 'MANAGER' })
    project = await createProject()
    await addMember(project, worker, 'WORKER')
    await addMember(project, manager, 'LEAD')
    task = await createTask(project, { assigneeId: worker.id })
  })

  afterAll(closeDb)

  it('chỉ đếm một dự án khi có cả trưởng và phó', async () => {
    await addMember(project, outsider, 'DEPUTY')
    const result = await api('get', '/projects?limit=1', manager)
    expect(result.body.data).toMatchObject({ total: 1, totalPages: 1 })
  })

  it('thành viên dự án xem được chi tiết công việc', async () => {
    const res = await api('get', `/tasks/${task.id}`, worker)
    expect(res.status).toBe(200)
    expect(res.body.data.id).toBe(task.id)
  })

  it('người ngoài dự án không xem được công việc, bình luận, danh sách công việc', async () => {
    expect((await api('get', `/tasks/${task.id}`, outsider)).status).toBe(403)
    expect((await api('get', `/tasks/${task.id}/comments`, outsider)).status).toBe(403)
    expect((await api('post', `/tasks/${task.id}/comments`, outsider).send({ content: 'xin chào' })).status).toBe(403)
    expect((await api('get', `/projects/${project.id}/tasks`, outsider)).status).toBe(403)
    expect((await api('get', `/projects/${project.id}`, outsider)).status).toBe(403)
    expect((await api('get', `/reports/burndown/${project.id}`, outsider)).status).toBe(403)
  })

  it('STAFF không xem được báo cáo toàn công ty', async () => {
    expect((await api('get', '/reports/kpi', worker)).status).toBe(403)
    expect((await api('get', '/reports/projects', worker)).status).toBe(403)
    expect((await api('get', '/reports/export?type=kpi', worker)).status).toBe(403)
  })

  it('sửa công việc bỏ qua các trường không được phép (projectId, rejectionCount)', async () => {
    const otherProject = await createProject({ name: 'Nhà phố Thủ Đức' })

    const res = await api('patch', `/tasks/${task.id}`, manager)
      .send({ title: 'Thi công trần (sửa)', projectId: otherProject.id, rejectionCount: 9 })

    expect(res.status).toBe(200)
    const saved = await Task.findByPk(task.id)
    expect(saved.title).toBe('Thi công trần (sửa)')
    expect(saved.projectId).toBe(project.id)
    expect(saved.rejectionCount).toBe(0)
  })

  it('tạo dự án bỏ qua trạng thái client tự gửi', async () => {
    const res = await api('post', '/projects', manager)
      .send({ name: 'Biệt thự Ecopark', branch: 'NORTH', status: 'COMPLETED' })

    expect(res.status).toBe(201)
    const saved = await Project.findByPk(res.body.data.id)
    expect(saved.status).toBe('PLANNING')
  })

  it('trang tổng quan tính tiến độ dự án đúng', async () => {
    await createTask(project, { status: 'DONE' })

    const res = await api('get', '/reports/dashboard', manager)

    expect(res.status).toBe(200)
    expect(res.body.data.activeProjects).toBe(1)
    expect(res.body.data.completedTasks).toBe(1)
    expect(res.body.data.projectList).toEqual([
      expect.objectContaining({ id: project.id, progress: 50 }),
    ])
  })
})
