import { logError } from './telemetry-utils';
import { logger } from './telemetry';

/**
 * 전역 에러 핸들러 설정
 */
export function setupGlobalErrorHandlers(): void {
  // window.onerror: JavaScript 런타임 에러 캐치
  window.onerror = (message, source, lineno, colno, error) => {
    logError('Global Error (window.onerror)', error || new Error(String(message)), {
      'error.source': source,
      'error.line': lineno,
      'error.column': colno,
      'error.message': String(message),
    });
    
    logger.error(`Uncaught Error: ${message}`, {
      source,
      lineno,
      colno,
      stack: error?.stack,
    });

    // 에러 전파 방지 (false 반환 시 기본 에러 처리)
    return false;
  };

  // window.onunhandledrejection: 처리되지 않은 Promise rejection 캐치
  window.onunhandledrejection = (event) => {
    const reason = event.reason;
    
    logError('Unhandled Promise Rejection', reason instanceof Error ? reason : new Error(String(reason)), {
      'promise.rejection': true,
      'promise.reason': String(reason),
    });

    logger.error('Unhandled Promise Rejection', {
      reason: String(reason),
      stack: reason instanceof Error ? reason.stack : undefined,
    });

    // 에러 전파 방지
    event.preventDefault();
  };

  logger.info('Global error handlers initialized');
}
