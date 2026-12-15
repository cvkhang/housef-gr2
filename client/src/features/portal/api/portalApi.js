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
