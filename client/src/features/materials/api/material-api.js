
import apiClient from '../../../lib/apiClient';

const path = (projectId) => '/projects/' + projectId + '/materials';

export async function fetchMaterials(projectId, params) {
  const { data } = await apiClient.get(path(projectId), { params });
  return data.data;
}

export async function fetchMaterialItems(projectId, params) {
  const { data } = await apiClient.get(path(projectId) + '/items', { params });
  return data.data;
}

export async function fetchMaterial(projectId, id, params) {
  const { data } = await apiClient.get(path(projectId) + '/' + id, { params });
  return data.data;
}

export async function createMaterial(projectId, { fields, photo }, onProgress) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.set(key, value));
  if (photo) form.set('photo', photo);
  const { data } = await apiClient.post(path(projectId), form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: ({ progress }) => { if (progress != null) onProgress(Math.round(progress * 100)); },
  });
  return data.data;
}

export async function reviewMaterial(projectId, id, action, fields) {
  const url = path(projectId) + '/' + id + '/' + action;
  const { data } = action === 'cost' ? await apiClient.patch(url, fields) : await apiClient.post(url, fields);
  return data.data;
}
