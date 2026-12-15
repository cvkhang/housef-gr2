
import apiClient from '../../../lib/apiClient';

const path = (projectId, portal = false) => (portal ? '/portal' : '') + '/projects/' + projectId + '/acceptances';

export async function fetchAcceptances(projectId, portal, params) {
  const { data } = await apiClient.get(path(projectId, portal), { params });
  return data.data;
}

export async function fetchAcceptance(projectId, id, portal) {
  const { data } = await apiClient.get(path(projectId, portal) + '/' + id);
  return data.data;
}

export async function saveAcceptance(projectId, id, fields) {
  const url = path(projectId);
  const { data } = id ? await apiClient.put(url + '/' + id, fields) : await apiClient.post(url, fields);
  return data.data;
}

export async function submitAcceptance(projectId, id) {
  const { data } = await apiClient.post(path(projectId) + '/' + id + '/submit');
  return data.data;
}

export async function decideAcceptance(projectId, id, { confirmed, round, note }) {
  const { data } = await apiClient.post(path(projectId, true) + '/' + id + (confirmed ? '/confirm' : '/request-changes'), { round, note });
  return data.data;
}

export async function fetchAcceptancePdf(projectId, id, portal) {
  const { data } = await apiClient.get(path(projectId, portal) + '/' + id + '/pdf', { responseType: 'blob' });
  return data;
}
