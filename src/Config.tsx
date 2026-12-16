import axios from 'axios';

const configuredUrl = (import.meta.env.VITE_BACKEND1_URL as string | undefined)
  ?.trim()
  .replace(/\/+$/, '');

export const BACKEND_URL =
  configuredUrl || (import.meta.env.DEV ? 'http://localhost:5000' : '');

export const isBackendConfigured = Boolean(BACKEND_URL);

export function getWebSocketUrl(ticket: string): string {
  if (!BACKEND_URL) {
    throw new Error('Backend URL is not configured.');
  }
  const url = new URL(BACKEND_URL);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('ticket', ticket);
  return url.toString();
}

export const apiClient = axios.create({
  baseURL: BACKEND_URL || undefined,
  timeout: 45_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractApiErrorMessage(err: unknown, fallback = 'An unexpected error occurred.'): string {
  if (!axios.isAxiosError(err)) {
    return fallback;
  }
  if (!err.response) {
    if (err.code === 'ECONNABORTED') {
      return 'Server took too long to respond (possibly waking up from cold start). Please retry.';
    }
    return 'Cannot connect to backend server. Please verify the server is running and try again.';
  }
  const data = err.response.data as {
    message?: string;
    error?: string | Array<{ message?: string }>;
  } | undefined;

  if (data?.error && Array.isArray(data.error)) {
    const messages = data.error
      .map((item) => item?.message)
      .filter((msg): msg is string => Boolean(msg));
    if (messages.length > 0) return messages.join(' • ');
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (err.response.status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }
  if (err.response.status === 503) {
    return 'Service temporarily unavailable. Please try again shortly.';
  }
  if (err.response.status >= 500) {
    return 'Server error. Please try again later.';
  }
  return fallback;
}
