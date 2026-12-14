import apiClient from '../../../lib/apiClient';

export const fetchChangeOrders = async (contractId, params = {}) => {
  const response = await apiClient.get(`/contracts/${contractId}/change-orders`, { params });
  return response.data.data;
};

export const fetchChangeOrder = async (id) => {
  const response = await apiClient.get(`/change-orders/${id}`);
  return response.data.data;
};

export const createChangeOrder = async (contractId, data) => {
  const response = await apiClient.post(`/contracts/${contractId}/change-orders`, data);
  return response.data.data;
};

export const updateChangeOrder = async (id, data) => {
  const response = await apiClient.patch(`/change-orders/${id}`, data);
  return response.data.data;
};

export const submitChangeOrder = async (id) => {
  const response = await apiClient.post(`/change-orders/${id}/submit`);
  return response.data.data;
};

export const cancelChangeOrder = async (id) => {
  const response = await apiClient.post(`/change-orders/${id}/cancel`, {});
  return response.data.data;
};

// Ghi nhận quyết định của khách: gửi multipart để kèm ảnh/bản scan (tuỳ chọn).
export const decideChangeOrder = async (id, decision, { note, file }) => {
  const form = new FormData();
  form.append('note', note);
  if (file) form.append('evidence', file);
  const response = await apiClient.post(`/change-orders/${id}/${decision}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data;
};

export const downloadChangeOrderPdf = async (id) => {
  const response = await apiClient.get(`/change-orders/${id}/pdf`, { responseType: 'blob' });
  return response.data;
};
