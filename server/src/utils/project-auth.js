import { Project, ProjectMember } from '../models/index.js'
import AppError from './app-error.js'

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
export const getProjectRole = async (projectId, userId, transaction) => {
  const membership = await ProjectMember.findOne({
    where: { projectId, userId },
    transaction,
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
export const canManageProject = async (projectId, userId, transaction) => {
  const role = await getProjectRole(projectId, userId, transaction)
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

/**
 * Vai trò hệ thống được xem mọi dự án (không cần là thành viên).
 */
const VIEW_ALL_SYSTEM_ROLES = ['ADMIN', 'BOD']

/**
 * Chặn người không có quyền xem dự án: ADMIN, BOD xem mọi dự án, vai trò khác phải là thành viên.
 * Dùng cho mọi API đọc/ghi dữ liệu thuộc một dự án (task, bình luận, đính kèm, minh chứng, báo cáo).
 */
export const assertCanViewProject = async (projectId, user) => {
  if (VIEW_ALL_SYSTEM_ROLES.includes(user.role)) return
  if (!(await isProjectMember(projectId, user.userId))) {
    throw new AppError(403, 'Bạn không có quyền truy cập dự án này', 'FORBIDDEN')
  }
}

/**
 * Quyền xem số tiền của dự án (đơn giá, thành tiền, giá trị hợp đồng, phát sinh, thanh toán).
 * Quyết định 14/12: chỉ người chịu trách nhiệm về tiền mới thấy tiền: ADMIN, BOD và LEAD, DEPUTY
 * của dự án. SUPERVISOR, DESIGNER, WORKER vẫn xem hạng mục, khối lượng nhưng API bỏ các trường tiền.
 */
export const canViewFinance = async (projectId, user, { projectRole } = {}) => {
  if (VIEW_ALL_SYSTEM_ROLES.includes(user.role)) return true
  if (projectRole !== undefined) return MANAGEMENT_ROLES.includes(projectRole)
  return canManageProject(projectId, user.userId)
}

/**
 * Chặn người không được sửa dữ liệu tiền của dự án (hợp đồng, dự toán, phiếu phát sinh).
 * ADMIN hoặc LEAD, DEPUTY của dự án; BOD chỉ xem.
 */
export const assertCanManageFinance = async (projectId, user) => {
  if (user.role === 'ADMIN') return
  if (user.role === 'BOD' || !(await canManageProject(projectId, user.userId))) {
    throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới được sửa hợp đồng và dự toán', 'FORBIDDEN')
  }
}

/**
 * Chặn người không phải quản lý dự án: ADMIN hoặc LEAD, DEPUTY của dự án.
 * Dùng cho việc ghi nhận thay khách (duyệt bản thiết kế).
 */
export const assertCanManageProject = async (projectId, user, message = 'Chỉ Trưởng/Phó dự án được làm việc này') => {
  if (user.role === 'ADMIN') return
  if (user.role === 'BOD' || !(await canManageProject(projectId, user.userId))) {
    throw new AppError(403, message, 'FORBIDDEN')
  }
}

/**
 * Tải bản thiết kế lên: ADMIN, Trưởng/Phó và người thiết kế (DESIGNER) của dự án.
 */
export const assertCanUploadDesign = async (projectId, user) => {
  if (user.role === 'ADMIN') return
  const role = await getProjectRole(projectId, user.userId)
  if (![...MANAGEMENT_ROLES, 'DESIGNER'].includes(role)) {
    throw new AppError(403, 'Chỉ Trưởng/Phó dự án và người thiết kế được tải bản thiết kế', 'FORBIDDEN')
  }
}

/**
 * Cổng khách hàng: khách chỉ xem dự án của chính mình (projects.customer_id).
 * Dự án của khách khác trả 404 chứ không 403, để khách không dò được id dự án nào tồn tại.
 * Trả về dự án (chỉ các cột `attributes`) để service dùng luôn, khỏi truy vấn lại.
 */
export const assertCustomerOwnsProject = async (projectId, user, attributes = ['id']) => {
  const project = user.role === 'CUSTOMER' && user.customerId
    ? await Project.findOne({ where: { id: projectId, customerId: user.customerId }, attributes })
    : null
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')
  return project
}

export {
  MANAGEMENT_ROLES,
  EXECUTION_ROLES,
  ALL_PROJECT_ROLES,
}

export const getMaterialPermissions = async (projectId, user) => {
  const [project, projectRole] = await Promise.all([
    Project.findByPk(projectId, { attributes: ['id'] }),
    getProjectRole(projectId, user.userId),
  ])
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')
  const canReview = MANAGEMENT_ROLES.includes(projectRole) && user.role !== 'BOD'
  const canRequest = ['SUPERVISOR', 'WORKER'].includes(projectRole) && !VIEW_ALL_SYSTEM_ROLES.includes(user.role)
  const showFinance = await canViewFinance(projectId, user, { projectRole })
  if (user.role === 'CUSTOMER' || (!canRequest && !showFinance)) {
    throw new AppError(403, 'Bạn không có quyền truy cập vật tư dự án này', 'FORBIDDEN')
  }
  return { canRequest, canReview, canViewFinance: showFinance }
}

export const getWarrantyProject = async (projectId, user, { manage = false, transaction } = {}) => {
  const attributes = ['id', 'warrantyAcceptanceId']
  if (user.role === 'CUSTOMER' && !manage) {
    return { project: await assertCustomerOwnsProject(projectId, user, attributes), canManage: false }
  }

  const role = await getProjectRole(projectId, user.userId, transaction)
  const canManage = MANAGEMENT_ROLES.includes(role) && !['BOD', 'CUSTOMER'].includes(user.role)
  if (!canManage && (manage || !VIEW_ALL_SYSTEM_ROLES.includes(user.role))) {
    throw new AppError(403, 'Chỉ Trưởng/Phó dự án được xử lý bảo hành', 'FORBIDDEN')
  }
  const project = await Project.findByPk(projectId, { attributes, transaction })
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')
  return { project, canManage }
}

export const assertWarrantyWorker = async (projectId, userId, transaction) => {
  const worker = await ProjectMember.findOne({
    where: { projectId, userId, roleInProject: 'WORKER' },
    attributes: ['id'],
    include: [{ association: 'user', attributes: [], where: { status: 'ACTIVE', role: ['STAFF', 'MANAGER'] } }],
    transaction,
  })
  if (!worker) throw new AppError(422, 'Chọn thợ đang hoạt động trong dự án', 'INVALID_WARRANTY_ASSIGNEE')
}
