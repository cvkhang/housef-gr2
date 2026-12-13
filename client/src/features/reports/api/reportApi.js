import apiClient from '../../../lib/apiClient';

export const fetchBurndown = async (projectId) => {
  const response = await apiClient.get(`/reports/burndown/${projectId}`);
  return response.data.data;
};
