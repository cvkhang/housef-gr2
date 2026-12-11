import { validatedBody } from '../middleware/validate.js'
import * as projectService from '../services/project.service.js'

export const getProjects = async (req, res) => {
  const { page, limit, status, search, branch } = req.query
  const data = await projectService.getProjects(req.user, { page, limit, status, search, branch })
  
  res.status(200).json({ success: true, data })
}

export const createProject = async (req, res) => {
  const data = await projectService.createProject(req.user, validatedBody(req))
  res.status(201).json({ success: true, data })
}

export const getProjectById = async (req, res) => {
  const data = await projectService.getProjectById(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const updateProject = async (req, res) => {
  const data = await projectService.updateProject(req.params.id, validatedBody(req), req.user)
  res.status(200).json({ success: true, data })
}

export const deleteProject = async (req, res) => {
  await projectService.deleteProject(req.params.id, req.user)
  res.status(200).json({ success: true, message: 'Đã xóa dự án lưu trữ thành công.' })
}

export const updateProjectStatus = async (req, res) => {
  const data = await projectService.updateProjectStatus(req.params.id, req.body.status, req.user)
  res.status(200).json({ success: true, data })
}

export const addMember = async (req, res) => {
  const { userId, roleInProject } = req.body
  const data = await projectService.addMember(req.params.id, userId, roleInProject, req.user)
  res.status(201).json({ success: true, data })
}

export const removeMember = async (req, res) => {
  const data = await projectService.removeMember(req.params.id, req.params.userId, req.user)
  res.status(200).json({ success: true, data })
}

export const updateMemberRole = async (req, res) => {
  const { roleInProject } = req.body
  const data = await projectService.updateMemberRole(req.params.id, req.params.userId, roleInProject, req.user)
  res.status(200).json({ success: true, data })
}
