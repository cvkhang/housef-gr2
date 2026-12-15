import { Task, TaskEvidence, sequelize } from '../models/index.js'
import { uploadFile, removeFile, withSignedUrls } from './storage.service.js'
import AppError from '../utils/app-error.js'
import { logActivity } from './activity.service.js'
import { assertCanViewProject, canManageProject } from '../utils/project-auth.js'

const assertWarrantyEvidenceEditable = (task, user) => {
  if (task.assigneeId !== user.userId) {
    throw new AppError(403, 'Chỉ thợ được giao mới cập nhật minh chứng bảo hành', 'FORBIDDEN')
  }
  if (task.status !== 'IN_PROGRESS') {
    throw new AppError(409, 'Minh chứng bảo hành chỉ sửa trong lúc đang thực hiện', 'WARRANTY_TASK_STATE')
  }
}

const createWarrantyEvidence = async (task, payload, user) => {
  try {
    return await sequelize.transaction(async (transaction) => {
      const current = await Task.findByPk(task.id, { transaction, lock: transaction.LOCK.UPDATE })
      assertWarrantyEvidenceEditable(current, user)
      if (payload.submissionRound !== current.rejectionCount + 1) {
        throw new AppError(409, 'Vòng nộp đã thay đổi. Tải lại công việc', 'WARRANTY_TASK_STATE')
      }
      return TaskEvidence.create(payload, { transaction })
    })
  } catch (error) {
    await removeFile(payload.filePath).catch(() => {})
    throw error
  }
}

export const uploadMultipleEvidences = async (taskId, files, user) => {
  const task = await Task.findByPk(taskId)
  if (!task) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND')
  await assertCanViewProject(task.projectId, user)
  if (task.warrantyRequestId) assertWarrantyEvidenceEditable(task, user)

  if (user.role === 'STAFF' && task.assigneeId !== user.userId) {
    throw new AppError(403, 'Only assigned staff can upload evidence', 'FORBIDDEN')
  }

  const currentRound = (task.rejectionCount || 0) + 1; // round = how many times rejected + 1

  const uploadedEvidences = []

  for (const file of files) {
    const filePath = await uploadFile(`tasks/${taskId}`, file)

    const payload = {
      taskId,
      filePath,
      fileType: file.mimetype,
      fileName: file.originalname,
      fileSize: file.size,
      uploadedBy: user.userId,
      submissionRound: currentRound,
    }
    const evidence = task.warrantyRequestId ? await createWarrantyEvidence(task, payload, user) : await TaskEvidence.create(payload)
    
    uploadedEvidences.push(evidence)
  }

  if (uploadedEvidences.length > 0) {
    await logActivity(user.userId, 'UPLOAD', 'TASK', taskId, { title: task.title })
  }

  return withSignedUrls(uploadedEvidences.map((e) => e.toJSON()))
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

  if (evidence.task.warrantyRequestId) {
    await sequelize.transaction(async (transaction) => {
      const task = await Task.findByPk(evidence.taskId, { transaction, lock: transaction.LOCK.UPDATE })
      assertWarrantyEvidenceEditable(task, user)
      if (evidence.submissionRound !== task.rejectionCount + 1) {
        throw new AppError(409, 'Chỉ xóa được minh chứng của vòng hiện tại', 'WARRANTY_TASK_STATE')
      }
      await evidence.destroy({ transaction })
    })
    await removeFile(evidence.filePath)
    return { message: 'Evidence deleted successfully' }
  }

  await removeFile(evidence.filePath)

  await evidence.destroy()
  return { message: 'Evidence deleted successfully' }
}

// QĐ-18: ảnh minh chứng đã duyệt tự hiện trên cổng khách; Trưởng/Phó ẩn từng ảnh nếu cần.
export const setCustomerVisibility = async (id, { hiddenFromCustomer }, user) => {
  const evidence = await TaskEvidence.findByPk(id, { include: [{ model: Task, as: 'task', attributes: ['id', 'projectId', 'warrantyRequestId'] }] })
  if (!evidence) throw new AppError(404, 'Evidence not found', 'EVIDENCE_NOT_FOUND')
  await assertCanViewProject(evidence.task.projectId, user)
  if (user.role !== 'ADMIN' && !(await canManageProject(evidence.task.projectId, user.userId))) {
    throw new AppError(403, 'Chỉ Trưởng/Phó dự án được ẩn hoặc hiện ảnh với khách', 'FORBIDDEN')
  }
  if (evidence.task.warrantyRequestId) {
    throw new AppError(409, 'Minh chứng sửa chữa thuộc hồ sơ bảo hành nội bộ', 'WARRANTY_EVIDENCE_PRIVATE')
  }

  await evidence.update({ hiddenFromCustomer })
  await logActivity(user.userId, 'UPDATE', 'TASK', evidence.taskId, {
    action: hiddenFromCustomer ? 'HIDE_EVIDENCE_FROM_CUSTOMER' : 'SHOW_EVIDENCE_TO_CUSTOMER',
    fileName: evidence.fileName,
  })
  return { id: evidence.id, hiddenFromCustomer: evidence.hiddenFromCustomer }
}
