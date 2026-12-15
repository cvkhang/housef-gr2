import { Task, TaskAttachment } from '../models/index.js'
import { uploadFile, removeFile, withSignedUrls } from './storage.service.js'
import AppError from '../utils/app-error.js'
import { assertCanViewProject } from '../utils/project-auth.js'

export const uploadMultipleAttachments = async (taskId, files, user) => {
  const task = await Task.findByPk(taskId)
  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')
  await assertCanViewProject(task.projectId, user)

  const uploadedAttachments = []
  for (const file of files) {
    const filePath = await uploadFile(`attachments/${taskId}`, file)

    const attachment = await TaskAttachment.create({
      taskId,
      filePath,
      fileType: file.mimetype,
      fileName: file.originalname,
      fileSize: file.size,
      uploadedBy: user.userId
    })
    
    uploadedAttachments.push(attachment)
  }

  return withSignedUrls(uploadedAttachments.map((a) => a.toJSON()))
}

export const deleteAttachment = async (id, user) => {
  const attachment = await TaskAttachment.findByPk(id, { include: [{ model: Task, as: 'task' }] })
  if (!attachment) throw new AppError(404, 'Không tìm thấy đính kèm', 'ATTACHMENT_NOT_FOUND')
  await assertCanViewProject(attachment.task.projectId, user)

  if (user.role === 'STAFF' && attachment.uploadedBy !== user.userId) {
    throw new AppError(403, 'Bạn chỉ có thể xóa tài liệu bạn tải lên', 'FORBIDDEN')
  }

  await removeFile(attachment.filePath)

  await attachment.destroy()
  return { message: 'Đã xóa tài liệu đính kèm thành công' }
}
