import apiClient from '../../../lib/apiClient';

export const fetchNotifications = async () => {
  const response = await apiClient.get('/notifications');
  return response.data.data;
};

export const markNotificationRead = async (id) => {
  const response = await apiClient.patch(`/notifications/${id}/read`);
  return response.data.data;
};

export const markAllNotificationsRead = async () => {
  const response = await apiClient.patch('/notifications/read-all');
  return response.data.data;
};
