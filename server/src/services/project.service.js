import { Op } from 'sequelize'
import { Project, ProjectMember, Task, User, ActivityLog, Customer } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { getIO } from '../config/socket.js'
import { BRANCH_VALUES } from '../utils/constants.js'
import {
  canManageProject,
  canViewFinance,
  isProjectLead,
  assertCanViewProject,
  getUserProjectIds,
  getUserManagedProjectIds,
  MANAGEMENT_ROLES,
  ALL_PROJECT_ROLES,
} from '../utils/project-auth.js'
import { logActivity } from './activity.service.js'
import { assertCustomerExists } from './customer.service.js'

// Nhân viên dự án cần tên, SĐT, địa chỉ khách để liên hệ; CCCD/MST chỉ xem ở trang khách hàng.
const customerInclude = {
  model: Customer,
  as: 'customer',
  attributes: ['id', 'name', 'phone', 'email', 'address'],
}

// Ngân sách và chi phí thực tế là số tiền nội bộ: chỉ người được xem tài chính mới nhận (quyết định 14/12).
const FINANCE_FIELDS = ['budget', 'actualCost']
const withoutFinance = (project) =>
  Object.fromEntries(Object.entries(project).filter(([key]) => !FINANCE_FIELDS.includes(key)))

const membersInclude = {
  model: ProjectMember,
  as: 'members',
  include: [{
    model: User,
    as: 'user',
    attributes: ['id', 'fullName', 'email', 'phone', 'avatarUrl', 'position', 'department', 'role']
  }]
}


export const getProjects = async (user, { page = 1, limit = 10, status, search, branch }) => {
  const offset = (page - 1) * limit
  const where = {}

  if (status) where.status = status
  if (search) {
    where.name = { [Op.iLike]: `%${search}%` }
  }

  // Lọc chi nhánh: branch=NORTH|CENTRAL|SOUTH lọc theo chi nhánh đó, branch=ALL không lọc.
  // Không truyền branch: MANAGER/BOD có chi nhánh mặc định chỉ thấy dự án chi nhánh của mình.
  if (BRANCH_VALUES.includes(branch)) {
    where.branch = branch
  } else if (!branch) {
    const isScopedRole = user.role === 'MANAGER' || user.role === 'BOD'
    if (isScopedRole && user.branch) {
      where.branch = user.branch
    }
  }

  // Filter dựa trên vai trò hệ thống
  if (user.role === 'STAFF') {
    // STAFF: chỉ thấy dự án mà họ tham gia
    const projectIds = await getUserProjectIds(user.userId)
    where.id = { [Op.in]: projectIds }
  } else if (user.role === 'MANAGER') {
    // MANAGER: thấy dự án mà họ tham gia (bất kỳ vai trò nào)
    const projectIds = await getUserProjectIds(user.userId)
    where.id = { [Op.in]: projectIds }
  }
  // ADMIN và BOD: thấy tất cả (không thêm điều kiện)

  const { count, rows } = await Project.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [customerInclude, {
      model: ProjectMember,
      as: 'members',
      where: { roleInProject: MANAGEMENT_ROLES },
      required: false,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'fullName', 'email', 'avatarUrl', 'position']
      }]
    }]
  })

  // ADMIN, BOD thấy hết; vai trò khác chỉ thấy tiền của dự án mình là Trưởng/Phó.
  const managedIds = ['ADMIN', 'BOD'].includes(user.role) ? null : new Set(await getUserManagedProjectIds(user.userId))
  const projects = rows.map((row) => (managedIds && !managedIds.has(row.id) ? withoutFinance(row.toJSON()) : row))

  return {
    projects,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / limit)
  }
}


export const createProject = async (user, projectData) => {
  if (!projectData.branch) {
    throw new AppError(400, 'Chi nhánh là bắt buộc khi tạo dự án', 'BRANCH_REQUIRED')
  }

  await assertCustomerExists(projectData.customerId)
  const project = await Project.create(projectData)

  // Tự động thêm người tạo làm Trưởng DA (LEAD)
  await ProjectMember.create({
    projectId: project.id,
    userId: user.userId,
    roleInProject: 'LEAD'
  })

  await logActivity(user.userId, 'CREATE', 'PROJECT', project.id, { name: project.name })

  return project
}

export const getProjectById = async (id, user) => {
  const project = await Project.findByPk(id, {
    include: [
      customerInclude,
      membersInclude,
      {
        model: Task,
        as: 'tasks',
        include: [
          { model: User, as: 'assignee', attributes: ['id', 'fullName', 'avatarUrl'] },
          { 
            model: ActivityLog, 
            as: 'activityLogs', 
            where: { action: 'STATUS_CHANGE' },
            required: false // LEFT OUTER JOIN
          }
        ]
      }
    ],
    order: [
      [{ model: Task, as: 'tasks' }, { model: ActivityLog, as: 'activityLogs' }, 'createdAt', 'ASC']
    ]
  })

  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  await assertCanViewProject(id, user)

  // Thống kê từ danh sách task đã tải ở trên, không truy vấn đếm lại.
  const totalTasks = project.tasks.length
  const doneTasks = project.tasks.filter(t => t.status === 'DONE').length

  // Derive trưởng/phó dự án từ members
  const leads = project.members
    .filter(m => m.roleInProject === 'LEAD')
    .map(m => m.user)
  const deputies = project.members
    .filter(m => m.roleInProject === 'DEPUTY')
    .map(m => m.user)

  const data = (await canViewFinance(id, user)) ? project.toJSON() : withoutFinance(project.toJSON())

  return {
    ...data,
    leads,
    deputies,
    stats: {
      totalTasks,
      doneTasks,
      progressPercentage: totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100)
    }
  }
}

export const updateProject = async (id, updateData, user) => {
  const project = await Project.findByPk(id)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Kiểm tra quyền: LEAD hoặc DEPUTY mới được sửa
  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(id, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền chỉnh sửa', 'FORBIDDEN')
    }
  }

  // Không cho đổi status qua route này
  delete updateData.status
  await assertCustomerExists(updateData.customerId)

  await project.update(updateData)

  await logActivity(user.userId, 'UPDATE', 'PROJECT', project.id, { name: project.name })

  try {
    getIO().to(`project:${id}`).emit('project:updated', project)
  } catch (err) {
    console.error('[Socket] Không thể gửi sự kiện project:updated', err)
  }

  return project
}

export const deleteProject = async (id, user) => {
  const project = await Project.findByPk(id)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Kiểm tra quyền: Chỉ ADMIN hoặc MANAGER (và là LEAD của dự án) mới được xóa
  if (user.role !== 'ADMIN') {
    const isLead = await isProjectLead(id, user.userId)
    if (!isLead) {
      throw new AppError(403, 'Chỉ Trưởng dự án hoặc Admin mới có quyền xóa dự án', 'FORBIDDEN')
    }
  }

  const name = project.name
  const idToLog = project.id
  await project.destroy()
  
  await logActivity(user.userId, 'DELETE', 'PROJECT', idToLog, { name })

  try {
    getIO().emit('project:deleted', { id }) // Có thể phát sự kiện toàn cục để reload danh sách
  } catch (err) {
    console.error('[Socket] Lỗi event project:deleted', err)
  }

  return true
}

export const updateProjectStatus = async (id, newStatus, user) => {
  const project = await Project.findByPk(id)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Chỉ LEAD hoặc ADMIN mới được đổi status dự án
  if (user.role !== 'ADMIN') {
    const isLead = await isProjectLead(id, user.userId)
    if (!isLead) {
      throw new AppError(403, 'Chỉ Trưởng dự án mới có quyền đổi trạng thái dự án', 'FORBIDDEN')
    }
  }

  const validTransitions = {
    PLANNING: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    IN_PROGRESS: ['PLANNING', 'COMPLETED', 'CANCELLED'],
    COMPLETED: ['PLANNING', 'IN_PROGRESS', 'CANCELLED'],
    CANCELLED: ['PLANNING', 'IN_PROGRESS', 'COMPLETED']
  }

  const allowedNext = validTransitions[project.status] || []
  if (!allowedNext.includes(newStatus)) {
    throw new AppError(400, `Không thể chuyển từ ${project.status} sang ${newStatus}`, 'INVALID_STATE_TRANSITION')
  }

  const oldStatus = project.status
  await project.update({ status: newStatus })

  await logActivity(user.userId, 'STATUS_CHANGE', 'PROJECT', project.id, {
    name: project.name,
    from: oldStatus,
    to: newStatus
  })

  try {
    getIO().to(`project:${id}`).emit('project:updated', project)
  } catch (err) {
    console.error('[Socket] Không thể gửi sự kiện project:updated', err)
  }

  return project
}

export const addMember = async (projectId, userId, roleInProject, user) => {
  const project = await Project.findByPk(projectId)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Kiểm tra quyền: LEAD hoặc DEPUTY mới được thêm member
  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền thêm thành viên', 'FORBIDDEN')
    }
  }

  const targetUser = await User.findByPk(userId)
  if (!targetUser) throw new AppError(404, 'Không tìm thấy người dùng', 'USER_NOT_FOUND')

  const existing = await ProjectMember.findOne({ where: { projectId, userId } })
  if (existing) throw new AppError(400, 'Người dùng đã là thành viên dự án', 'ALREADY_MEMBER')

  // Validate role
  if (roleInProject && !ALL_PROJECT_ROLES.includes(roleInProject)) {
    throw new AppError(400, `Vai trò không hợp lệ: ${roleInProject}`, 'INVALID_ROLE')
  }

  const membership = await ProjectMember.create({
    projectId,
    userId,
    roleInProject: roleInProject || 'WORKER'
  })

  try {
    const io = getIO()
    io.in(`user:${userId}`).socketsJoin(`project:${projectId}`)
    io.to(`project:${projectId}`).emit('project:updated', project)
  } catch (err) {
    console.error('[Socket] Lỗi khi xử lý socket cho addMember', err)
  }

  return membership
}

export const removeMember = async (projectId, userId, user) => {
  const project = await Project.findByPk(projectId)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Kiểm tra quyền: LEAD hoặc DEPUTY mới được xóa member
  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền xóa thành viên', 'FORBIDDEN')
    }
  }

  const membership = await ProjectMember.findOne({ where: { projectId, userId: parseInt(userId, 10) } })
  if (!membership) throw new AppError(404, 'Không tìm thấy thành viên', 'MEMBERSHIP_NOT_FOUND')

  // Không cho xóa LEAD cuối cùng
  if (membership.roleInProject === 'LEAD') {
    const leadCount = await ProjectMember.count({
      where: { projectId, roleInProject: 'LEAD' }
    })
    if (leadCount <= 1) {
      throw new AppError(400, 'Không thể xóa Trưởng dự án duy nhất. Hãy chỉ định người khác làm Trưởng trước.', 'CANNOT_REMOVE_LAST_LEAD')
    }
  }

  // DEPUTY không được xóa LEAD
  const callerRole = await canManageProject(projectId, user.userId)
  if (callerRole && membership.roleInProject === 'LEAD') {
    const callerIsLead = await isProjectLead(projectId, user.userId)
    if (!callerIsLead && user.role !== 'ADMIN') {
      throw new AppError(403, 'Phó dự án không có quyền xóa Trưởng dự án', 'FORBIDDEN')
    }
  }

  await membership.destroy()

  try {
    const io = getIO()
    io.in(`user:${userId}`).socketsLeave(`project:${projectId}`)
    io.to(`project:${projectId}`).emit('project:updated', project)
  } catch (err) {
    console.error('[Socket] Lỗi khi xử lý socket cho removeMember', err)
  }

  return { message: 'Đã xóa thành viên khỏi dự án' }
}

export const updateMemberRole = async (projectId, userId, newRole, user) => {
  const project = await Project.findByPk(projectId)
  if (!project) throw new AppError(404, 'Không tìm thấy dự án', 'PROJECT_NOT_FOUND')

  // Chỉ LEAD hoặc ADMIN mới được đổi role
  if (user.role !== 'ADMIN') {
    const callerIsLead = await isProjectLead(projectId, user.userId)
    if (!callerIsLead) {
      throw new AppError(403, 'Chỉ Trưởng dự án mới có quyền đổi vai trò thành viên', 'FORBIDDEN')
    }
  }

  if (!ALL_PROJECT_ROLES.includes(newRole)) {
    throw new AppError(400, `Vai trò không hợp lệ: ${newRole}`, 'INVALID_ROLE')
  }

  const membership = await ProjectMember.findOne({ where: { projectId, userId: parseInt(userId, 10) } })
  if (!membership) throw new AppError(404, 'Không tìm thấy thành viên', 'MEMBERSHIP_NOT_FOUND')

  // Nếu đang từ LEAD xuống role khác, đảm bảo còn ít nhất 1 LEAD
  if (membership.roleInProject === 'LEAD' && newRole !== 'LEAD') {
    const leadCount = await ProjectMember.count({
      where: { projectId, roleInProject: 'LEAD' }
    })
    if (leadCount <= 1) {
      throw new AppError(400, 'Phải có ít nhất 1 Trưởng dự án. Hãy chỉ định người khác làm Trưởng trước.', 'MUST_HAVE_LEAD')
    }
  }

  await membership.update({ roleInProject: newRole })

  try {
    getIO().to(`project:${projectId}`).emit('project:updated', project)
  } catch (err) {
    console.error('[Socket] Lỗi khi xử lý socket cho updateMemberRole', err)
  }

  return membership
}
