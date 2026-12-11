import { randomUUID } from 'node:crypto'
import { Task, TaskEvidence } from '../models/index.js'
import { supabase } from '../config/supabase.js'
import AppError from '../utils/app-error.js'
import { logActivity } from './activity.service.js'
import { assertCanViewProject } from '../utils/project-auth.js'

export const uploadMultipleEvidences = async (taskId, files, user) => {
  const task = await Task.findByPk(taskId)
  if (!task) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND')
  await assertCanViewProject(task.projectId, user)

  if (user.role === 'STAFF' && task.assigneeId !== user.userId) {
    throw new AppError(403, 'Only assigned staff can upload evidence', 'FORBIDDEN')
  }

  const currentRound = (task.rejectionCount || 0) + 1; // round = how many times rejected + 1

  const uploadedEvidences = []

  for (const file of files) {
    const fileExt = file.originalname.split('.').pop()
    const fileName = `${randomUUID()}.${fileExt}`
    const filePath = `tasks/${taskId}/${fileName}`

    const { error } = await supabase.storage
      .from('evidences')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      })

    if (error) {
      throw new AppError(500, 'Failed to upload to storage: ' + error.message, 'STORAGE_ERROR')
    }

    const { data: publicUrlData } = supabase.storage
      .from('evidences')
      .getPublicUrl(filePath)

    const evidence = await TaskEvidence.create({
      taskId,
      fileUrl: publicUrlData.publicUrl,
      fileType: file.mimetype,
      fileName: file.originalname,
      fileSize: file.size,
      uploadedBy: user.userId,
      submissionRound: currentRound,
    })
    
    uploadedEvidences.push(evidence)
  }

  if (uploadedEvidences.length > 0) {
    await logActivity(user.userId, 'UPLOAD', 'TASK', taskId, { title: task.title })
  }

  return uploadedEvidences
}

export const deleteEvidence = async (id, user) => {
  const evidence = await TaskEvidence.findByPk(id, { include: [{ model: Task, as: 'task' }] })
  if (!evidence) throw new AppError(404, 'Evidence not found', 'EVIDENCE_NOT_FOUND')
  await assertCanViewProject(evidence.task.projectId, user)

  if (user.role === 'STAFF' && evidence.uploadedBy !== user.userId) {
    throw new AppError(403, 'You can only delete your own evidence', 'FORBIDDEN')
  }
  
  if (evidence.task.status === 'DONE') {
    throw new AppError(400, 'Cannot delete evidence from a completed task', 'TASK_ALREADY_DONE')
  }

  const urlParts = evidence.fileUrl.split('/evidences/')
  if (urlParts.length > 1) {
    const filePath = urlParts[1]
    await supabase.storage.from('evidences').remove([filePath])
  }

  await evidence.destroy()
  return { message: 'Evidence deleted successfully' }
}
