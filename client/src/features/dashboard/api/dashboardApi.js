import apiClient from '../../../lib/apiClient';

export const fetchDashboardMetrics = async () => {
  const response = await apiClient.get('/reports/dashboard');
  return response.data.data;
};

export const fetchActivityLogs = async ({ page = 1, limit = 10, entityType } = {}) => {
  const params = new URLSearchParams({ page, limit, ...(entityType ? { entityType } : {}) });
  const response = await apiClient.get(`/activity-logs?${params}`);
  return response.data.data;
};
