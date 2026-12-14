import apiClient from '../../../lib/apiClient';

export const fetchProjectContract = async (projectId) => {
  const response = await apiClient.get(`/projects/${projectId}/contract`);
  return response.data.data;
};

export const createContract = async (projectId, data) => {
  const response = await apiClient.post(`/projects/${projectId}/contract`, data);
  return response.data.data;
};

export const updateContract = async (id, data) => {
  const response = await apiClient.patch(`/contracts/${id}`, data);
  return response.data.data;
};

export const deleteContract = async (id) => {
  await apiClient.delete(`/contracts/${id}`);
};

export const signContract = async (id, data) => {
  const response = await apiClient.post(`/contracts/${id}/sign`, data);
  return response.data.data;
};

export const addBoqItem = async (contractId, data) => {
  const response = await apiClient.post(`/contracts/${contractId}/items`, data);
  return response.data.data;
};

export const updateBoqItem = async (id, data) => {
  const response = await apiClient.patch(`/boq-items/${id}`, data);
  return response.data.data;
};

export const deleteBoqItem = async (id) => {
  await apiClient.delete(`/boq-items/${id}`);
};

export const fetchContracts = async (params) => {
  const response = await apiClient.get('/contracts', { params });
  return response.data.data;
};
