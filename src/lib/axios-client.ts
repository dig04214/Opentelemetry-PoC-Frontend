import axios, { type AxiosInstance, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { logNetworkRequest, logNetworkResponse, logError } from './telemetry-utils';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Axios 인스턴스 생성
const axiosClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 시작 시간 저장을 위한 맵
const requestStartTimes = new Map<string, number>();

// Request Interceptor: 요청 시작 로그
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const requestId = `${config.method?.toUpperCase()}-${config.url}-${Date.now()}`;
    config.headers.set('X-Request-ID', requestId);
    requestStartTimes.set(requestId, Date.now());

    logNetworkRequest(
      config.method?.toUpperCase() || 'GET',
      config.url || '',
      config.data
    );

    return config;
  },
  (error) => {
    logError('Axios Request Error', error);
    return Promise.reject(error);
  }
);

// Response Interceptor: 응답/에러 로그
axiosClient.interceptors.response.use(
  (response) => {
    const requestId = response.config.headers.get('X-Request-ID') as string;
    const startTime = requestStartTimes.get(requestId);
    const duration = startTime ? Date.now() - startTime : undefined;
    
    if (requestId) {
      requestStartTimes.delete(requestId);
    }

    logNetworkResponse(
      response.config.method?.toUpperCase() || 'GET',
      response.config.url || '',
      response.status,
      response.data,
      duration
    );

    return response;
  },
  (error: AxiosError) => {
    const config = error.config;
    if (config) {
      const requestId = config.headers?.get('X-Request-ID') as string;
      const startTime = requestStartTimes.get(requestId);
      const duration = startTime ? Date.now() - startTime : undefined;
      
      if (requestId) {
        requestStartTimes.delete(requestId);
      }

      const status = error.response?.status || 0;
      logNetworkResponse(
        config.method?.toUpperCase() || 'GET',
        config.url || '',
        status,
        error.response?.data,
        duration
      );
    }

    logError('Axios Response Error', error, {
      'http.status_code': error.response?.status,
      'error.response': JSON.stringify(error.response?.data),
    });

    return Promise.reject(error);
  }
);

export default axiosClient;
