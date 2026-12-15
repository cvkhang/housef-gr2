import * as portalService from '../services/portal.service.js'

export const listProjects = async (req, res) => {
  const data = await portalService.listProjects(req.user)
  res.status(200).json({ success: true, data })
}

export const getProject = async (req, res) => {
  const data = await portalService.getProject(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}

export const listTasks = async (req, res) => {
  const { page, limit } = req.query
  const data = await portalService.listTasks(req.params.id, req.user, { page, limit })
  res.status(200).json({ success: true, data })
}

export const listPhotos = async (req, res) => {
  const { page, limit } = req.query
  const data = await portalService.listPhotos(req.params.id, req.user, { page, limit })
  res.status(200).json({ success: true, data })
}
