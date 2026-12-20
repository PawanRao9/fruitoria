import axios from 'axios';

export const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fruitora_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
