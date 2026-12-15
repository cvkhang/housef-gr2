
import apiClient from '../../../lib/apiClient';

const path = (projectId, portal) => (portal ? '/portal' : '') + '/projects/' + projectId + '/warranty';

export async function fetchWarranty(projectId, portal, params) {
  const { data } = await apiClient.get(path(projectId, portal), { params });
  return data.data;
}

export async function fetchWarrantyRequest(projectId, id, portal, params) {
  const { data } = await apiClient.get(path(projectId, portal) + '/' + id, { params });
  return data.data;
}

export async function fetchHandoverOptions(projectId, params) {
  const { data } = await apiClient.get(path(projectId, false) + '/handover-options', { params });
  return data.data;
}

export async function openWarranty(projectId, acceptanceId) {
  const { data } = await apiClient.post(path(projectId, false) + '/handover', { acceptanceId });
  return data.data;
}

export async function submitWarrantyRequest(projectId, { fields, photo }, onProgress) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.set(key, value));
  form.set('photo', photo);
  const { data } = await apiClient.post(path(projectId, true), form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: ({ progress }) => { if (progress != null) onProgress(Math.round(progress * 100)); },
  });
  return data.data;
}

export async function respondWarranty(projectId, id, action, fields) {
  const { data } = await apiClient.post(path(projectId, false) + '/' + id + '/' + action, fields);
  return data.data;
}
