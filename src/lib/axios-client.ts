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

    // Request 헤더 추출
    const requestHeaders: Record<string, string> = {};
    if (config.headers) {
      Object.keys(config.headers).forEach((key) => {
        const value = config.headers.get(key);
        if (value) {
          requestHeaders[key] = String(value);
        }
      });
    }

    logNetworkRequest(
      config.method?.toUpperCase() || 'GET',
      config.url || '',
      config.data,
      requestHeaders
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

    // Response 헤더 추출
    const responseHeaders: Record<string, string> = {};
    if (response.headers) {
      Object.keys(response.headers).forEach((key) => {
        responseHeaders[key] = String(response.headers[key]);
      });
    }

    logNetworkResponse(
      response.config.method?.toUpperCase() || 'GET',
      response.config.url || '',
      response.status,
      response.data,
      duration,
      responseHeaders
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

      // Response 헤더 추출 (에러 응답에도 헤더가 있을 수 있음)
      const responseHeaders: Record<string, string> = {};
      if (error.response?.headers) {
        Object.keys(error.response.headers).forEach((key) => {
          responseHeaders[key] = String(error.response!.headers[key]);
        });
      }

      logNetworkResponse(
        config.method?.toUpperCase() || 'GET',
        config.url || '',
        status,
        error.response?.data,
        duration,
        responseHeaders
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
