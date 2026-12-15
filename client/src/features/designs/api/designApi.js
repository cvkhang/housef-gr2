import apiClient from '../../../lib/apiClient';

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

const toForm = (fields) => {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') form.append(key, value);
  });
  return form;
};

export const fetchDesigns = async (projectId, params) => {
  const response = await apiClient.get(`/projects/${projectId}/designs`, { params });
  return response.data.data;
};

export const fetchDesign = async (id) => {
  const response = await apiClient.get(`/designs/${id}`);
  return response.data.data;
};

export const createDesign = async (projectId, { title, description, note, file }) => {
  const response = await apiClient.post(`/projects/${projectId}/designs`, toForm({ title, description, note, file }), multipart);
  return response.data.data;
};

export const uploadDesignVersion = async (designId, { note, file }) => {
  const response = await apiClient.post(`/designs/${designId}/versions`, toForm({ note, file }), multipart);
  return response.data.data;
};

export const decideDesignOnBehalf = async (versionId, approved, { note, file }) => {
  const action = approved ? 'approve' : 'request-changes';
  const response = await apiClient.post(`/design-versions/${versionId}/${action}`, toForm({ note, evidence: file }), multipart);
  return response.data.data;
};
