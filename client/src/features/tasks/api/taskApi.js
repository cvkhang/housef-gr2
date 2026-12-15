import apiClient from '../../../lib/apiClient';

export const taskApi = {
  getTasks: async (params = {}) => {
    const { data } = await apiClient.get('/tasks', { params });
    return data;
  },

  getProjectTasks: async (projectId, params = {}) => {
    const { data } = await apiClient.get(`/projects/${projectId}/tasks`, { params });
    return data;
  },

  getTaskById: async (taskId) => {
    const { data } = await apiClient.get(`/tasks/${taskId}`);
    return data.data; // Using standardized response struct
  },

  createTask: async (projectId, payload) => {
    const { data } = await apiClient.post(`/projects/${projectId}/tasks`, payload);
    return data.data;
  },

  updateTaskStatus: async (taskId, status) => {
    const { data } = await apiClient.patch(`/tasks/${taskId}/status`, { status });
    return data.data;
  },

  updateTask: async (taskId, updateData) => {
    const { data } = await apiClient.patch(`/tasks/${taskId}`, updateData);
    return data.data;
  },

  deleteTask: async (taskId) => {
    const { data } = await apiClient.delete(`/tasks/${taskId}`);
    return data.data;
  },

  uploadTaskAttachment: async (taskId, files) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    const { data } = await apiClient.post(`/tasks/${taskId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  setEvidenceVisibility: async (evidenceId, hiddenFromCustomer) => {
    const { data } = await apiClient.patch(`/evidences/${evidenceId}/visibility`, { hiddenFromCustomer });
    return data.data;
  },

  createReview: async (taskId, reviewData) => {
    const { data } = await apiClient.post(`/tasks/${taskId}/reviews`, reviewData);
    return data.data;
  },

  getComments: async (taskId) => {
    const { data } = await apiClient.get(`/tasks/${taskId}/comments`);
    return data.data;
  },

  createComment: async (taskId, content) => {
    const { data } = await apiClient.post(`/tasks/${taskId}/comments`, { content });
    return data.data;
  },

  // onProgress(phần trăm) để hiện tiến trình tải ảnh trên điện thoại.
  uploadEvidence: async (taskId, files, onProgress) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    const { data } = await apiClient.post(`/tasks/${taskId}/evidences`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress
        ? (event) => onProgress(Math.round((event.loaded * 100) / (event.total || 1)))
        : undefined,
    });
    return data.data;
  },
};
