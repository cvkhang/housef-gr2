import { randomUUID } from 'node:crypto'
import { Task, TaskAttachment } from '../models/index.js'
import { supabase } from '../config/supabase.js'
import AppError from '../utils/app-error.js'
import { assertCanViewProject } from '../utils/project-auth.js'

export const uploadMultipleAttachments = async (taskId, files, user) => {
  const task = await Task.findByPk(taskId)
  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')
  await assertCanViewProject(task.projectId, user)

  const uploadedAttachments = []
  for (const file of files) {
    const fileExt = file.originalname.split('.').pop()
    const fileName = `${randomUUID()}.${fileExt}`
    const filePath = `attachments/${taskId}/${fileName}`

    const { error } = await supabase.storage
      .from('evidences')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      })

    if (error) {
      throw new AppError(500, 'Lỗi lưu trữ: ' + error.message, 'STORAGE_ERROR')
    }

    const { data: publicUrlData } = supabase.storage
      .from('evidences')
      .getPublicUrl(filePath)

    const attachment = await TaskAttachment.create({
      taskId,
      fileUrl: publicUrlData.publicUrl,
      fileType: file.mimetype,
      fileName: file.originalname,
      fileSize: file.size,
      uploadedBy: user.userId
    })
    
    uploadedAttachments.push(attachment)
  }

  return uploadedAttachments
}

export const deleteAttachment = async (id, user) => {
  const attachment = await TaskAttachment.findByPk(id, { include: [{ model: Task, as: 'task' }] })
  if (!attachment) throw new AppError(404, 'Không tìm thấy đính kèm', 'ATTACHMENT_NOT_FOUND')
  await assertCanViewProject(attachment.task.projectId, user)

  if (user.role === 'STAFF' && attachment.uploadedBy !== user.userId) {
    throw new AppError(403, 'Bạn chỉ có thể xóa tài liệu bạn tải lên', 'FORBIDDEN')
  }

  const urlParts = attachment.fileUrl.split('/evidences/')
  if (urlParts.length > 1) {
    const filePath = urlParts[1]
    await supabase.storage.from('evidences').remove([filePath])
  }

  await attachment.destroy()
  return { message: 'Đã xóa tài liệu đính kèm thành công' }
}
