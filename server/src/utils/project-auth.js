import { ProjectMember } from '../models/index.js'

/**
 * Vai trò quản lý trong dự án (có quyền tạo/sửa/review task)
 */
const MANAGEMENT_ROLES = ['LEAD', 'DEPUTY']

/**
 * Vai trò thực thi trong dự án (nhận task, upload evidence, comment)
 */
const EXECUTION_ROLES = ['SUPERVISOR', 'DESIGNER', 'WORKER']

/**
 * Tất cả vai trò hợp lệ trong dự án
 */
const ALL_PROJECT_ROLES = [...MANAGEMENT_ROLES, ...EXECUTION_ROLES]

/**
 * Lấy vai trò của user trong 1 dự án cụ thể.
 * @returns {string|null} role_in_project hoặc null nếu không phải thành viên
 */
export const getProjectRole = async (projectId, userId) => {
  const membership = await ProjectMember.findOne({
    where: { projectId, userId },
  })
  return membership ? membership.roleInProject : null
}

/**
 * Kiểm tra user có phải thành viên của dự án không.
 */
export const isProjectMember = async (projectId, userId) => {
  const role = await getProjectRole(projectId, userId)
  return role !== null
}

/**
 * Kiểm tra user có quyền quản lý dự án không (LEAD hoặc DEPUTY).
 * Dùng để kiểm tra quyền: tạo task, review task, approve/reject, thêm/xóa member.
 */
export const canManageProject = async (projectId, userId) => {
  const role = await getProjectRole(projectId, userId)
  return MANAGEMENT_ROLES.includes(role)
}

/**
 * Kiểm tra user có phải LEAD của dự án không.
 * Dùng cho: đổi status project, xóa LEAD/DEPUTY khác.
 */
export const isProjectLead = async (projectId, userId) => {
  const role = await getProjectRole(projectId, userId)
  return role === 'LEAD'
}

/**
 * Lấy danh sách user IDs có quyền quản lý (LEAD + DEPUTY) trong 1 dự án.
 * Dùng để gửi notification cho tất cả quản lý khi có sự kiện.
 */
export const getProjectManagerIds = async (projectId) => {
  const managers = await ProjectMember.findAll({
    where: { projectId, roleInProject: MANAGEMENT_ROLES },
    attributes: ['userId'],
  })
  return managers.map(m => m.userId)
}

/**
 * Lấy danh sách project IDs mà user tham gia (bất kỳ role nào).
 */
export const getUserProjectIds = async (userId) => {
  const memberships = await ProjectMember.findAll({
    where: { userId },
    attributes: ['projectId'],
  })
  return memberships.map(m => m.projectId)
}

/**
 * Lấy danh sách project IDs mà user có quyền quản lý (LEAD hoặc DEPUTY).
 */
export const getUserManagedProjectIds = async (userId) => {
  const memberships = await ProjectMember.findAll({
    where: { userId, roleInProject: MANAGEMENT_ROLES },
    attributes: ['projectId'],
  })
  return memberships.map(m => m.projectId)
}

export {
  MANAGEMENT_ROLES,
  EXECUTION_ROLES,
  ALL_PROJECT_ROLES,
}
