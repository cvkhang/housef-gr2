import * as evidenceService from '../services/evidence.service.js'
import AppError from '../utils/app-error.js'

export const uploadEvidence = async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError(400, 'No files uploaded', 'FILE_REQUIRED')
  }
  
  const data = await evidenceService.uploadMultipleEvidences(req.params.taskId, req.files, req.user)
  res.status(201).json({ success: true, data })
}

export const deleteEvidence = async (req, res) => {
  const data = await evidenceService.deleteEvidence(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}
