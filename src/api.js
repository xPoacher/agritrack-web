import axios from 'axios';

export const API_URL =
  import.meta.env.VITE_API_URL || 'https://agritrack-backend-zyo1.onrender.com';

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('userProfile');
      window.dispatchEvent(new Event('agritrack:unauthorized'));
    }
    return Promise.reject(error);
  },
);
