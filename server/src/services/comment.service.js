import { TaskComment, User, Task } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { logActivity } from './activity.service.js'
import { assertCanViewProject } from '../utils/project-auth.js'

export const getTaskComments = async (taskId, user, { page = 1, limit = 20 }) => {
  const task = await Task.findByPk(taskId)
  if (!task) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND')
  await assertCanViewProject(task.projectId, user)

  const offset = (page - 1) * limit

  const { count, rows } = await TaskComment.findAndCountAll({
    where: { taskId },
    limit,
    offset,
    order: [['createdAt', 'ASC']],
    include: [{
      model: User,
      as: 'author',
      attributes: ['id', 'fullName', 'avatarUrl', 'role']
    }]
  })

  return {
    comments: rows,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / limit)
  }
}

export const createComment = async (taskId, content, user) => {
  const task = await Task.findByPk(taskId)
  if (!task) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND')
  await assertCanViewProject(task.projectId, user)

  const comment = await TaskComment.create({
    taskId,
    authorId: user.userId,
    content
  })

  const newComment = await TaskComment.findByPk(comment.id, {
    include: [{
      model: User,
      as: 'author',
      attributes: ['id', 'fullName', 'avatarUrl', 'role']
    }]
  })

  await logActivity(user.userId, 'COMMENT', 'TASK', taskId, { title: task.title })

  return newComment
}
