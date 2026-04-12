import * as attachmentService from '../services/attachment.service.js'
import AppError from '../utils/app-error.js'

export const uploadAttachment = async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError(400, 'Chưa tải file lên', 'FILE_REQUIRED')
  }
  
  const data = await attachmentService.uploadMultipleAttachments(req.params.taskId, req.files, req.user)
  res.status(201).json({ success: true, data })
}

export const deleteAttachment = async (req, res) => {
  const data = await attachmentService.deleteAttachment(req.params.id, req.user)
  res.status(200).json({ success: true, data })
}
