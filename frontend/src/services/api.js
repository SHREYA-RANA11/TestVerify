import axios from 'axios';
import { API_URL } from '../config';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const sendSensorData = (data) => api.post('/sensors/data', data);
export const getLatestReading = (deviceId) => api.get(`/sensors/latest/${deviceId}`);
export const getHistoricalData = (deviceId, days = 7) => 
  api.get(`/sensors/history/${deviceId}?days=${days}`);
export const getDashboardStats = () => api.get('/sensors/dashboard/stats');

export default api;