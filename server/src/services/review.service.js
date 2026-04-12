import { TaskReview, Task, Project } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { updateTaskStatus } from './task.service.js'
import { canManageProject } from '../utils/project-auth.js'
import { logActivity } from './activity.service.js'

export const createReview = async (taskId, reviewData, user) => {
  const task = await Task.findByPk(taskId, { include: [{ model: Project, as: 'project' }] })
  if (!task) throw new AppError(404, 'Không tìm thấy công việc', 'TASK_NOT_FOUND')

  // Kiểm tra quyền: LEAD hoặc DEPUTY mới được review
  if (user.role !== 'ADMIN') {
    const canManage = await canManageProject(task.projectId, user.userId)
    if (!canManage) {
      throw new AppError(403, 'Chỉ Trưởng/Phó dự án mới có quyền đánh giá công việc', 'FORBIDDEN')
    }
  }

  if (task.status !== 'PENDING_REVIEW') {
    throw new AppError(400, 'Công việc chưa ở trạng thái chờ duyệt', 'INVALID_TASK_STATUS')
  }

  if (reviewData.verdict === 'REJECTED' && !reviewData.comment) {
    throw new AppError(400, 'Cần ghi lý do khi từ chối công việc', 'COMMENT_REQUIRED')
  }

  if (reviewData.verdict === 'APPROVED' && (!reviewData.qualityScore || !reviewData.evidenceScore)) {
    throw new AppError(400, 'Cần chấm điểm chất lượng và minh chứng khi duyệt', 'SCORES_REQUIRED')
  }

  const review = await TaskReview.create({
    ...reviewData,
    taskId,
    reviewerId: user.userId
  })

  // Tự động cập nhật trạng thái task dựa trên kết quả đánh giá
  if (reviewData.verdict === 'APPROVED') {
    await updateTaskStatus(taskId, 'DONE', user)
  } else if (reviewData.verdict === 'REJECTED') {
    await task.increment('rejectionCount')
    await updateTaskStatus(taskId, 'IN_PROGRESS', user)
  }

  await logActivity(user.userId, 'REVIEW', 'TASK', taskId, { title: task.title, verdict: reviewData.verdict })

  return review
}
