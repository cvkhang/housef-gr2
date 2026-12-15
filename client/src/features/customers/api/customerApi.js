import apiClient from '../../../lib/apiClient';

export const fetchCustomers = async (params = {}) => {
  const filtered = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  const response = await apiClient.get('/customers', { params: filtered });
  return response.data.data;
};

export const fetchCustomer = async (id) => {
  const response = await apiClient.get(`/customers/${id}`);
  return response.data.data;
};

export const createCustomer = async (data) => {
  const response = await apiClient.post('/customers', data);
  return response.data.data;
};

export const updateCustomer = async (id, data) => {
  const response = await apiClient.patch(`/customers/${id}`, data);
  return response.data.data;
};

export const deleteCustomer = async (id) => {
  const response = await apiClient.delete(`/customers/${id}`);
  return response.data.data;
};

export const createCustomerAccount = async (id, email) => {
  const response = await apiClient.post(`/customers/${id}/account`, { email });
  return response.data.data;
};

export const resetCustomerPassword = async (id) => {
  const response = await apiClient.post(`/customers/${id}/account/reset-password`);
  return response.data.data;
};

export const setCustomerAccountStatus = async (id, status) => {
  const response = await apiClient.patch(`/customers/${id}/account`, { status });
  return response.data.data;
};
