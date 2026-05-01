import axios from 'axios';
import useAuthStore from '../stores/useAuthStore';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }

    const serverMessage = error.response?.data?.error?.message;
    const message = serverMessage || error.message || 'Có lỗi xảy ra, vui lòng thử lại sau';
    
    if (error.response?.status !== 401) {
       toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
