import axios from 'axios';

// Backend address. Set VITE_API_URL in frontend/.env to point at a deployed backend.
export const BACKEND_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

const API = axios.create({
  baseURL: `${BACKEND_URL}/api`,
});

// Every request ඒකේ JWT token automatically add කරනවා
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is expired or invalid, clear the saved session and send the user to login.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthCall = error.config?.url?.startsWith('/auth/');
    if (status === 401 && !isAuthCall && localStorage.getItem('token')) {
      ['token', 'role', 'email', 'userId'].forEach((key) => localStorage.removeItem(key));
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;