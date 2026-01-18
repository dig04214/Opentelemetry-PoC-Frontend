import { logNetworkRequest, logNetworkResponse, logError } from './telemetry-utils';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

interface FetchOptions extends RequestInit {
  params?: Record<string, string>;
}

/**
 * OpenTelemetry 로깅이 통합된 Fetch API Wrapper
 */
export async function fetchClient<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { params, ...fetchOptions } = options;

  // URL 생성
  let url = `${API_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams.toString()}`;
  }

  const method = fetchOptions.method || 'GET';
  const startTime = Date.now();

  try {
    // Request 헤더 추출
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers as Record<string, string>),
    };

    // 요청 로그
    logNetworkRequest(method, url, fetchOptions.body, requestHeaders);

    const response = await fetch(url, {
      ...fetchOptions,
      headers: requestHeaders,
    });

    const duration = Date.now() - startTime;
    const data = await response.json().catch(() => null);

    // Response 헤더 추출
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    // 응답 로그
    logNetworkResponse(method, url, response.status, data, duration, responseHeaders);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return data as T;
  } catch (error) {
    const duration = Date.now() - startTime;
    logError(`Fetch Error: ${method} ${url}`, error, {
      'http.duration_ms': duration,
    });
    throw error;
  }
}
