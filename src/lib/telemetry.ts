import { LoggerProvider, BatchLogRecordProcessor, ConsoleLogRecordExporter } from '@opentelemetry/sdk-logs';
import { resourceFromAttributes, defaultResource } from '@opentelemetry/resources';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { logs, SeverityNumber } from '@opentelemetry/api-logs';
import { WebTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import { XMLHttpRequestInstrumentation } from '@opentelemetry/instrumentation-xml-http-request';

// 환경 변수
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const OTEL_ENDPOINT = import.meta.env.VITE_OTEL_ENDPOINT || 'http://localhost:8080/v1/logs';
const ENV = import.meta.env.VITE_ENV || 'development';
const SERVICE_NAME = import.meta.env.VITE_SERVICE_NAME || 'vibe-frontend';
const SERVICE_VERSION = import.meta.env.VITE_SERVICE_VERSION || '1.0.0';

const isDevelopment = ENV === 'development';

// Resource 설정
const resource = defaultResource().merge(
  resourceFromAttributes({
    'service.name': SERVICE_NAME,
    'service.version': SERVICE_VERSION,
    'deployment.environment': ENV,
    'service.instance.id': `${SERVICE_NAME}-${Date.now()}`,
  })
);

// LoggerProvider 설정
const logExporter = new OTLPLogExporter({
  url: OTEL_ENDPOINT,
  headers: {},
});

let loggerProvider: LoggerProvider;

if (isDevelopment) {
  // 개발 환경: 콘솔 출력 + 백엔드 전송
  loggerProvider = new LoggerProvider({
    resource,
    processors: [
      new BatchLogRecordProcessor(new ConsoleLogRecordExporter()),
      new BatchLogRecordProcessor(logExporter)
    ],
  });
} else {
  // 프로덕션 환경: OTLP HTTP로만 전송
  loggerProvider = new LoggerProvider({
    resource,
    processors: [
      new BatchLogRecordProcessor(logExporter)
    ],
  });
}

logs.setGlobalLoggerProvider(loggerProvider);

// TracerProvider 설정
const traceExporter = new OTLPTraceExporter({
  url: OTEL_ENDPOINT.replace('/logs', '/traces'),
});

const tracerProvider = new WebTracerProvider({
  resource,
  spanProcessors: [new BatchSpanProcessor(traceExporter)],
});
tracerProvider.register();

// Auto Instrumentation 설정
registerInstrumentations({
  instrumentations: [
    new FetchInstrumentation({
      // OTel 전송 요청 자체를 추적하지 않음 (무한 루프 방지)
      ignoreUrls: [
        /\/v1\/logs/,
        /\/v1\/traces/,
      ],
      propagateTraceHeaderCorsUrls: [new RegExp(API_URL)],
      clearTimingResources: true,
    }),
    new XMLHttpRequestInstrumentation({
      ignoreUrls: [
        /\/v1\/logs/,
        /\/v1\/traces/,
      ],
      propagateTraceHeaderCorsUrls: [new RegExp(API_URL)],
    }),
  ],
});

// Custom Logger 생성
const otelLogger = loggerProvider.getLogger(SERVICE_NAME, SERVICE_VERSION);

export const logger = {
  debug: (message: string, attributes?: Record<string, unknown>) => {
    otelLogger.emit({
      severityNumber: SeverityNumber.DEBUG,
      severityText: 'DEBUG',
      body: message,
      attributes: {
        ...attributes,
        timestamp: new Date().toISOString(),
      },
    });
  },
  info: (message: string, attributes?: Record<string, unknown>) => {
    otelLogger.emit({
      severityNumber: SeverityNumber.INFO,
      severityText: 'INFO',
      body: message,
      attributes: {
        ...attributes,
        timestamp: new Date().toISOString(),
      },
    });
  },
  warn: (message: string, attributes?: Record<string, unknown>) => {
    otelLogger.emit({
      severityNumber: SeverityNumber.WARN,
      severityText: 'WARN',
      body: message,
      attributes: {
        ...attributes,
        timestamp: new Date().toISOString(),
      },
    });
  },
  error: (message: string, attributes?: Record<string, unknown>) => {
    otelLogger.emit({
      severityNumber: SeverityNumber.ERROR,
      severityText: 'ERROR',
      body: message,
      attributes: {
        ...attributes,
        timestamp: new Date().toISOString(),
      },
    });
  },
};

export { loggerProvider, tracerProvider };
