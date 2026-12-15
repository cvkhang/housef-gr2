import * as activityService from '../services/activity.service.js'

export const getActivities = async (req, res) => {
  const { page, limit, entityType, entityId } = req.query
  const data = await activityService.getActivities({ page, limit, entityType, entityId }, req.user)
  res.status(200).json({ success: true, data })
}
