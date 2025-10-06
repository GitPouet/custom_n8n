import axios from 'axios';

function resolveBaseURL() {
  const base = document.querySelector('meta[name="n8n-base-path"]')?.getAttribute('content');
  if (base) {
    return base.replace(/\/$/, '');
  }
  return '';
}

export const apiClient = axios.create({
  baseURL: `${resolveBaseURL()}/rest`,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

apiClient.interceptors.request.use((config) => {
  const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  if (csrf) {
    config.headers.set('csrf-token', csrf);
  }
  return config;
});
