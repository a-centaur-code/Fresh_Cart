import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attach JWT to every request if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fv_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If token expired → clear stored auth so the app logs out
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fv_token');
      localStorage.removeItem('fv_user');
    }
    return Promise.reject(err);
  }
);

// Small helper so every page shows the same error text
export const getErrorMessage = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong';

export default api;
