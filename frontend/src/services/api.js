import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (import.meta.env.DEV) {
    console.debug('[API] request', {
      method: config.method,
      url: config.url,
      headers: config.headers,
      data: config.data,
    });
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.debug('[API] response', {
        url: response.config.url,
        status: response.status,
        data: response.data,
      });
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (!error.response) {
      // Network error, backend down, or CORS error
      console.error('[API] Network Error: Backend might be down or unreachable', {
        url,
        message: error.message,
      });
      // You can also dispatch a custom event here if you want to show a global toast
      window.dispatchEvent(new CustomEvent('api-network-error', { detail: error.message }));
    } else if (import.meta.env.DEV) {
      console.error('[API] response error', {
        url,
        status,
        data: error.response?.data,
        message: error.message,
      });
    }

    return Promise.reject(error);
  }
);

export default api;
