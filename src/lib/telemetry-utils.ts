import { logger } from './telemetry';
import { trace, type Span, SpanStatusCode, context } from '@opentelemetry/api';

const tracer = trace.getTracer('vibe-frontend');

/**
 * HTTP 요청 로그
 */
export function logNetworkRequest(
  method: string,
  url: string,
  body?: unknown,
  headers?: Record<string, string>
): void {
  logger.info(`HTTP Request: ${method} ${url}`, {
    'http.method': method,
    'http.url': url,
    'http.request.body': body ? JSON.stringify(body) : undefined,
    'http.request.headers': headers ? JSON.stringify(headers) : undefined,
  });
}

/**
 * HTTP 응답 로그
 */
export function logNetworkResponse(
  method: string,
  url: string,
  status: number,
  data?: unknown,
  duration?: number,
  headers?: Record<string, string>
): void {
  const severity = status >= 400 ? 'error' : 'info';
  const logFn = severity === 'error' ? logger.error : logger.info;

  logFn(`HTTP Response: ${method} ${url} - ${status}`, {
    'http.method': method,
    'http.url': url,
    'http.status_code': status,
    'http.response.body': data ? JSON.stringify(data) : undefined,
    'http.duration_ms': duration,
    'http.response.headers': headers ? JSON.stringify(headers) : undefined,
  });
}

/**
 * 에러 로그 (Stack Trace 포함)
 */
export function logError(
  message: string,
  error: Error | unknown,
  context?: Record<string, unknown>
): void {
  const errorObj = error instanceof Error ? error : new Error(String(error));

  logger.error(message, {
    'error.type': errorObj.name,
    'error.message': errorObj.message,
    'error.stack': errorObj.stack,
    ...context,
  });
}

/**
 * 상태 변경 로그
 */
export function logStateChange(
  storeName: string,
  actionType: string,
  prevState: unknown,
  nextState: unknown
): void {
  logger.debug(`State Change: ${storeName}.${actionType}`, {
    'state.store': storeName,
    'state.action': actionType,
    'state.prev': JSON.stringify(prevState),
    'state.next': JSON.stringify(nextState),
  });
}

/**
 * 커스텀 Span 생성 헬퍼
 */
export function createSpan<T>(
  spanName: string,
  fn: (span: Span) => T | Promise<T>
): Promise<T> {
  return tracer.startActiveSpan(spanName, async (span) => {
    try {
      const result = await Promise.resolve(fn(span));
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (error) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error instanceof Error ? error.message : String(error),
      });
      span.recordException(error instanceof Error ? error : new Error(String(error)));
      throw error;
    } finally {
      span.end();
    }
  });
}

/**
 * 현재 컨텍스트에서 Span 가져오기
 */
export function getCurrentSpan(): Span | undefined {
  return trace.getSpan(context.active());
}
