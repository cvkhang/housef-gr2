import apiClient from '../../../lib/apiClient';

export const changePassword = async (data) => {
  const response = await apiClient.post('/auth/change-password', data);
  return response.data.data;
};
