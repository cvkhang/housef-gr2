import apiClient from '../../../lib/apiClient';

export const fetchUsers = async (params = {}) => {
  const filtered = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  const query = new URLSearchParams(filtered).toString();
  const response = await apiClient.get(`/users?${query}`);
  return response.data.data;
};

export const createUser = async (data) => {
  const response = await apiClient.post('/users', data);
  return response.data.data;
};

export const updateUser = async (id, data) => {
  const response = await apiClient.patch(`/users/${id}`, data);
  return response.data.data;
};

export const deleteUser = async (id) => {
  const response = await apiClient.delete(`/users/${id}`);
  return response.data.data;
};
