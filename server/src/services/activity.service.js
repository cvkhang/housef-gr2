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
    const warrantyTaskProject = sequelize.literal(
      '(SELECT project_id FROM tasks WHERE id = "ActivityLog"."entity_id" AND warranty_request_id IS NOT NULL)',
    )
    where[Op.or] = [
      { entityType: { [Op.notIn]: ['TASK', 'ACCEPTANCE', 'PAYMENT_PLAN', 'PAYMENT', 'MATERIAL_REQUEST', 'WARRANTY_REQUEST', 'WARRANTY_HANDOVER'] } },
      { entityType: 'TASK', [Op.or]: [
        sequelize.where(warrantyTaskProject, { [Op.is]: null }),
        sequelize.where(warrantyTaskProject, { [Op.in]: projectIds }),
      ] },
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
