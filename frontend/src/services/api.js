import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

const getGuestId = () => {
  let id = localStorage.getItem('arrmora_guest_id');
  if (!id) {
    id = 'guest_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('arrmora_guest_id', id);
  }
  return id;
};

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  config.headers['x-guest-id'] = getGuestId();
  const isAdminRoute = config.url?.startsWith('/admin');
  const token = isAdminRoute
    ? localStorage.getItem('arrmora_admin_token')
    : localStorage.getItem('arrmora_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
