import { validatedBody } from '../middleware/validate.js'
import * as taskService from '../services/task.service.js'

export const getAllTasks = async (req, res) => {
  const { page, limit, status, priority, projectIds } = req.query
  const data = await taskService.getAllTasks(req.user, { page, limit, status, priority, projectIds })
  res.status(200).json({ success: true, data })
}

export const getProjectTasks = async (req, res) => {
  const { projectId } = req.params
  const { page, limit, status, assigneeId, priority } = req.query

  const data = await taskService.getProjectTasks(projectId, req.user, { page, limit, status, assigneeId, priority })
  res.status(200).json({ success: true, data })
}

export const createTask = async (req, res) => {
  const { projectId } = req.params
  const data = await taskService.createTask(projectId, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}

export const getTaskById = async (req, res) => {
  const data = await taskService.getTaskDetails(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const updateTask = async (req, res) => {
  const data = await taskService.updateTask(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const updateTaskStatus = async (req, res) => {
  const { status } = req.body
  const data = await taskService.updateTaskStatus(req.params.id, status, req.user)
  res.status(200).json({ success: true, data })
}

export const deleteTask = async (req, res) => {
  const data = await taskService.deleteTask(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}
