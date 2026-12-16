import { sequelize, ActivityLog, User, Project, Task } from '../models/index.js'
import { Op } from 'sequelize'
import { getUserManagedProjectIds, getUserProjectIds } from '../utils/project-auth.js'

export const getActivities = async ({ page = 1, limit = 20, entityType, entityId }, user) => {
  const offset = (page - 1) * limit
  const where = {}

  if (entityType) where.entityType = entityType
  if (entityId) where.entityId = entityId
  if (!['ADMIN', 'BOD'].includes(user.role)) {
    const [projectIds, managedIds] = await Promise.all([
      getUserProjectIds(user.userId),
      getUserManagedProjectIds(user.userId),
    ])
    const projectId = sequelize.literal('"ActivityLog"."details"->>\'projectId\'')
    // Nhật ký cũ thiếu projectId. Tra cả bản ghi đã xoá mềm để giữ lịch sử.
    const scoped = (entityType, sql, ids) => ({
      entityType,
      [Op.and]: sequelize.where(sequelize.literal(sql), { [Op.in]: ids }),
    })
    where[Op.or] = [
      { entityType: 'PROJECT', entityId: { [Op.in]: projectIds } },
      scoped('TASK', '(SELECT project_id FROM tasks WHERE id = "ActivityLog"."entity_id")', projectIds),
      scoped('DESIGN', '(SELECT project_id FROM designs WHERE id = "ActivityLog"."entity_id")', projectIds),
      scoped('CONTRACT', '(SELECT project_id FROM contracts WHERE id = "ActivityLog"."entity_id")', managedIds),
      scoped('CHANGE_ORDER', '(SELECT c.project_id FROM change_orders o JOIN contracts c ON c.id = o.contract_id WHERE o.id = "ActivityLog"."entity_id")', managedIds),
      scoped('BOQ_ITEM', '(SELECT c.project_id FROM boq_items b JOIN contracts c ON c.id = b.contract_id WHERE b.id = "ActivityLog"."entity_id")', managedIds),
      { entityType: 'ACCEPTANCE', [Op.and]: sequelize.where(projectId, { [Op.in]: projectIds.map(String) }) },
      { entityType: { [Op.in]: ['PAYMENT_PLAN', 'PAYMENT', 'MATERIAL_REQUEST', 'WARRANTY_REQUEST', 'WARRANTY_HANDOVER'] },
        [Op.and]: sequelize.where(projectId, { [Op.in]: managedIds.map(String) }) },
    ]
  }

  const { count, rows } = await ActivityLog.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'fullName', 'email', 'avatarUrl']
    }]
  })

  const projectIds = [...new Set(rows.filter(r => r.entityType === 'PROJECT').map(r => r.entityId))]
  const taskIds    = [...new Set(rows.filter(r => r.entityType === 'TASK').map(r => r.entityId))]

  const [projects, tasks] = await Promise.all([
    projectIds.length
      ? Project.findAll({ where: { id: { [Op.in]: projectIds } }, attributes: ['id', 'name'], paranoid: false })
      : [],
    taskIds.length
      ? Task.findAll({ where: { id: { [Op.in]: taskIds } }, attributes: ['id', 'title'], paranoid: false })
      : [],
  ])

  const projectMap = Object.fromEntries(projects.map(p => [p.id, p.name]))
  const taskMap    = Object.fromEntries(tasks.map(t => [t.id, t.title]))

  const enriched = rows.map(log => {
    const plain = log.toJSON()
    const existingDetails = plain.details || {}

    if (plain.entityType === 'PROJECT' && projectMap[plain.entityId]) {
      plain.details = { name: projectMap[plain.entityId], ...existingDetails }
    } else if (plain.entityType === 'TASK' && taskMap[plain.entityId]) {
      plain.details = { name: taskMap[plain.entityId], ...existingDetails }
    }

    return plain
  })

  return {
    activities: enriched,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / limit)
  }
}

export const logActivity = async (userId, action, entityType, entityId, details = {}, transaction) => {
  const log = await ActivityLog.create({
    userId,
    action,
    entityType,
    entityId,
    details
  }, { transaction })
  return log
}
