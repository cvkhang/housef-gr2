import apiClient from '../../../lib/apiClient';

export const fetchBurndown = async (projectId) => {
  const response = await apiClient.get(`/reports/burndown/${projectId}`);
  return response.data.data;
};

// Bỏ các bộ lọc "ALL"/rỗng để server hiểu là không lọc.
const toParams = (filters) =>
  new URLSearchParams(Object.entries(filters).filter(([, value]) => value && value !== 'ALL'));

export const fetchKpiReport = async ({ branch, department }) => {
  const response = await apiClient.get(`/reports/kpi?${toParams({ branch, department })}`);
  return response.data.data;
};

export const fetchKpiTrend = async ({ months, branch }) => {
  const response = await apiClient.get(`/reports/kpi/trend?${new URLSearchParams({ months, branch })}`);
  return response.data.data;
};

export const fetchProjectReport = async ({ branch }) => {
  const response = await apiClient.get(`/reports/projects?${toParams({ branch })}`);
  return response.data.data;
};

export const downloadReportExcel = async ({ type, branch, department }) => {
  const response = await apiClient.get(`/reports/export?${toParams({ type, branch, department })}`, { responseType: 'blob' });
  return response.data;
};
