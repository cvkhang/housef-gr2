import apiClient from '../../../lib/apiClient';

export const fetchProjects = async (params = { page: 1, limit: 10 }) => {
  const query = new URLSearchParams(params).toString();
  const response = await apiClient.get(`/projects?${query}`);
  return response.data.data;
};

export const fetchProjectById = async (id) => {
  const response = await apiClient.get(`/projects/${id}`);
  return response.data.data;
};

export const createProject = async (data) => {
  const response = await apiClient.post('/projects', data);
  return response.data.data;
};

export const updateProject = async (id, data) => {
  const response = await apiClient.patch(`/projects/${id}`, data);
  return response.data.data;
};

export const updateProjectStatus = async (id, status) => {
  const response = await apiClient.patch(`/projects/${id}/status`, { status });
  return response.data.data;
};

export const deleteProject = async (id) => {
  const response = await apiClient.delete(`/projects/${id}`);
  return response.data.data;
};

export const addProjectMember = async (projectId, userId, roleInProject = 'WORKER') => {
  const response = await apiClient.post(`/projects/${projectId}/members`, { userId, roleInProject });
  return response.data.data;
};

export const removeProjectMember = async (projectId, userId) => {
  const response = await apiClient.delete(`/projects/${projectId}/members/${userId}`);
  return response.data.data;
};

export const updateMemberRole = async (projectId, userId, roleInProject) => {
  const response = await apiClient.patch(`/projects/${projectId}/members/${userId}/role`, { roleInProject });
  return response.data.data;
};
