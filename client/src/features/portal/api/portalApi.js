import apiClient from '../../../lib/apiClient';

export const fetchPortalProjects = async () => {
  const response = await apiClient.get('/portal/projects');
  return response.data.data;
};

export const fetchPortalProject = async (id) => {
  const response = await apiClient.get(`/portal/projects/${id}`);
  return response.data.data;
};

export const fetchPortalTasks = async (id, params) => {
  const response = await apiClient.get(`/portal/projects/${id}/tasks`, { params });
  return response.data.data;
};

export const fetchPortalPhotos = async (id, params) => {
  const response = await apiClient.get(`/portal/projects/${id}/photos`, { params });
  return response.data.data;
};

export const fetchPortalChangeOrders = async (projectId, params) => {
  const response = await apiClient.get(`/portal/projects/${projectId}/change-orders`, { params });
  return response.data.data;
};

export const fetchPortalChangeOrder = async (id) => {
  const response = await apiClient.get(`/portal/change-orders/${id}`);
  return response.data.data;
};

export const decidePortalChangeOrder = async (id, approved, note) => {
  const response = await apiClient.post(`/portal/change-orders/${id}/${approved ? 'approve' : 'reject'}`, { note });
  return response.data.data;
};

export const downloadPortalChangeOrderPdf = async (id) => {
  const response = await apiClient.get(`/portal/change-orders/${id}/pdf`, { responseType: 'blob' });
  return response.data;
};

export const fetchPortalDesigns = async (projectId, params) => {
  const response = await apiClient.get(`/portal/projects/${projectId}/designs`, { params });
  return response.data.data;
};

export const fetchPortalDesign = async (id) => {
  const response = await apiClient.get(`/portal/designs/${id}`);
  return response.data.data;
};

export const decidePortalDesignVersion = async (versionId, approved, note) => {
  const response = await apiClient.post(`/portal/design-versions/${versionId}/${approved ? 'approve' : 'request-changes'}`, { note });
  return response.data.data;
};
