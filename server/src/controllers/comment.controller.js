import * as commentService from '../services/comment.service.js'

export const getTaskComments = async (req, res) => {
  const { taskId } = req.params
  const { page, limit } = req.query
  const data = await commentService.getTaskComments(taskId, req.user, { page, limit })
  res.status(200).json({ success: true, data })
}

export const createComment = async (req, res) => {
  const { taskId } = req.params
  const { content } = req.body
  const data = await commentService.createComment(taskId, content, req.user)
  res.status(201).json({ success: true, data })
}
