import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mocking authenticated user header for assignment
api.interceptors.request.use((config) => {
  config.headers['x-user-id'] = 'user-default-uuid';
  return config;
});

export default api;
