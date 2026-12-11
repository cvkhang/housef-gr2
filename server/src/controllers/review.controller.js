import { validatedBody } from '../middleware/validate.js'
import * as reviewService from '../services/review.service.js'

export const createReview = async (req, res) => {
  const { taskId } = req.params
  const data = await reviewService.createReview(taskId, validatedBody(req), req.user)
  res.status(201).json({ success: true, data })
}
