// apps/src/services/http.ts
import axios from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:3000/api',
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // o desde tu contexto useAuth
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
