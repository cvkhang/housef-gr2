
import apiClient from '../../../lib/apiClient';

const path = (projectId, portal = false) => (portal ? '/portal' : '') + '/projects/' + projectId + '/payments';

export async function fetchPayments(projectId, portal) {
  const { data } = await apiClient.get(path(projectId, portal));
  return data.data;
}

export async function savePlan(projectId, milestones) {
  const { data } = await apiClient.put(path(projectId), { milestones });
  return data.data;
}

export async function fetchReceipts(projectId, id, portal, params) {
  const { data } = await apiClient.get(path(projectId, portal) + '/' + id + '/receipts', { params });
  return data.data;
}

export async function recordReceipt(projectId, id, fields) {
  const { data } = await apiClient.post(path(projectId) + '/' + id + '/receipts', fields);
  return data.data;
}
