import axios from 'axios';
import logger from '../middleware/logger';
import { API_BASE_URL, API_ENDPOINT } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getAuthToken = () => {
  if (typeof window === 'undefined') {
    return import.meta.env.VITE_NOTIFICATIONS_API_TOKEN || '';
  }

  return (
    window.localStorage.getItem('campus-notifications-token') ||
    import.meta.env.VITE_NOTIFICATIONS_API_TOKEN ||
    ''
  );
};

const mergeHeaders = (config) => {
  const token = getAuthToken();

  if (!token) {
    return config;
  }

  const authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;

  return {
    ...config,
    headers: {
      ...config.headers,
      Authorization: authorization,
    },
  };
};

api.interceptors.request.use(
  (config) => {
    const nextConfig = mergeHeaders(config);

    logger.info(
      'api',
      'request',
      {
        method: nextConfig.method?.toUpperCase(),
        url: nextConfig.url,
        params: nextConfig.params,
      }
    );
    return nextConfig;
  },
  (error) => {
    logger.error('api', 'request_error', { message: error.message });
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    const data = response.data;
    const size = Array.isArray(data)
      ? data.length
      : Array.isArray(data?.data)
        ? data.data.length
        : Array.isArray(data?.notifications)
          ? data.notifications.length
          : 1;

    logger.info(
      'api',
      'response',
      {
        status: response.status,
        url: response.config.url,
        size,
      }
    );
    return response;
  },
  (error) => {
    const status = error.response?.status || 'NETWORK_ERROR';
    const message =
      error.response?.data?.message || error.message || 'Unknown error';

    logger.error('api', 'response_error', { status, message, url: error.config?.url });

    return Promise.reject({ status, message, originalError: error });
  }
);

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''));

export const getNotifications = async (params = {}) => {
  const response = await api.get(API_ENDPOINT, { params: cleanParams(params) });
  return response.data;
};

export default api;
