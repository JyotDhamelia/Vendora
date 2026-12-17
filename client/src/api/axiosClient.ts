import axios, { AxiosRequestConfig } from 'axios';

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 60000
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && !config.headers['x-auth-token'] && !config.headers.Authorization) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config as (AxiosRequestConfig & { _retried?: boolean }) | undefined;
    const isIdempotentGet = (config?.method || '').toLowerCase() === 'get';
    const isNetworkOrTimeout =
      !error?.response && (error?.code === 'ECONNABORTED' || error?.message === 'Network Error');

    if (config && isIdempotentGet && isNetworkOrTimeout && !config._retried) {
      config._retried = true;
      return axiosClient(config);
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
