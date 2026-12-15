import { Op } from 'sequelize'
import { sequelize, Project, ProjectMember, Task, TaskEvidence, User } from '../models/index.js'
import { assertCustomerOwnsProject } from '../utils/project-auth.js'
import { withSignedUrls } from './storage.service.js'

// Cổng khách hàng chỉ trả các cột khách được xem: không có ngân sách, chi phí thực tế,
// ghi chú nội bộ, người được giao việc hay điểm đánh giá.
const PROJECT_FIELDS = ['id', 'name', 'status', 'address', 'projectType', 'startDate', 'endDate']

// Đếm công việc theo trạng thái cho nhiều dự án trong một truy vấn (bỏ việc đã huỷ).
const countTasks = async (projectIds) => {
  const result = new Map(projectIds.map((id) => [id, { total: 0, done: 0, byStatus: {} }]))
  if (projectIds.length === 0) return result

  const rows = await sequelize.query(
    `SELECT project_id AS "projectId", status, COUNT(*)::int AS count
     FROM tasks
     WHERE project_id IN (:projectIds) AND deleted_at IS NULL AND status <> 'CANCELLED'
     GROUP BY project_id, status`,
    { replacements: { projectIds }, type: sequelize.QueryTypes.SELECT },
  )
  for (const row of rows) {
    const entry = result.get(row.projectId)
    entry.byStatus[row.status] = row.count
    entry.total += row.count
    if (row.status === 'DONE') entry.done += row.count
  }
  return result
}

export const listProjects = async (user) => {
  const projects = await Project.findAll({
    where: { customerId: user.customerId },
    attributes: PROJECT_FIELDS,
    order: [['createdAt', 'DESC']],
  })
  const counts = await countTasks(projects.map((p) => p.id))
  return projects.map((p) => ({ ...p.toJSON(), tasks: counts.get(p.id) }))
}

export const getProject = async (projectId, user) => {
  const project = await assertCustomerOwnsProject(projectId, user, PROJECT_FIELDS)

  const [counts, lead] = await Promise.all([
    countTasks([project.id]),
    ProjectMember.findOne({
      where: { projectId: project.id, roleInProject: 'LEAD' },
      attributes: ['userId'],
      include: [{ model: User, as: 'user', attributes: ['fullName', 'phone', 'email'] }],
    }),
  ])

  return {
    ...project.toJSON(),
    tasks: counts.get(project.id),
    // Người khách liên hệ: Trưởng dự án.
    contact: lead?.user ?? null,
  }
}

export const listTasks = async (projectId, user, { page = 1, limit = 50 }) => {
  await assertCustomerOwnsProject(projectId, user)
  const { count, rows } = await Task.findAndCountAll({
    where: { projectId, status: { [Op.ne]: 'CANCELLED' } },
    attributes: ['id', 'title', 'status', 'dueDate', 'completedAt'],
    order: [[sequelize.literal('due_date IS NULL'), 'ASC'], ['dueDate', 'ASC'], ['id', 'ASC']],
    limit,
    offset: (page - 1) * limit,
  })
  return { tasks: rows, total: count, page, totalPages: Math.ceil(count / limit) }
}

// QĐ-18: chỉ ảnh jpg, png của công việc đã duyệt, đúng vòng nộp được duyệt
// (vòng = số lần bị trả lại + 1), trừ ảnh quản lý đã ẩn.
export const listPhotos = async (projectId, user, { page = 1, limit = 24 }) => {
  await assertCustomerOwnsProject(projectId, user)
  const { count, rows } = await TaskEvidence.findAndCountAll({
    where: {
      fileType: ['image/jpeg', 'image/png'],
      hiddenFromCustomer: false,
      [Op.and]: sequelize.where(
        sequelize.col('TaskEvidence.submission_round'),
        Op.eq,
        sequelize.literal('"task"."rejection_count" + 1'),
      ),
    },
    attributes: ['id', 'filePath', 'fileName', 'createdAt'],
    include: [{
      model: Task,
      as: 'task',
      attributes: ['id', 'title', 'completedAt'],
      where: { projectId, status: 'DONE' },
    }],
    order: [[{ model: Task, as: 'task' }, 'completedAt', 'DESC'], ['id', 'ASC']],
    limit,
    offset: (page - 1) * limit,
  })
  const photos = await withSignedUrls(rows.map((r) => r.toJSON()))
  return { photos, total: count, page, totalPages: Math.ceil(count / limit) }
}
