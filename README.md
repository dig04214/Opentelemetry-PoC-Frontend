# OpenTelemetry PoC Frontend

React 18+/Vite 기반의 OpenTelemetry(OTel) 통합 실습용 대시보드입니다. Fetch, Axios, TanStack Query, Zustand 상태 변경, 전역/React 에러를 한 화면에서 테스트하고 OTLP로 로그·트레이스를 전송합니다.

## 주요 스택

- React 18+, TypeScript, Vite
- Zustand, Axios, @tanstack/react-query
- Tailwind CSS (v4)
- OpenTelemetry JS Web SDK  
  (`@opentelemetry/sdk-logs`, `@opentelemetry/sdk-trace-web`, `@opentelemetry/instrumentation-fetch`, `@opentelemetry/instrumentation-xml-http-request`)

## 프로젝트 특징

- `src/lib/telemetry.ts`: 서비스 리소스 태그(service.name/version, deployment.environment, instance id) 설정 및 OTLP 로그/트레이스 Exporter 구성.  
  개발 환경은 콘솔 + OTLP 병행, 프로덕션은 OTLP 전용으로 전송하며 `/v1/logs`, `/v1/traces`는 무한 루프 방지를 위해 추적에서 제외.
- `telemetry-utils`: HTTP 요청/응답, 에러(Stack 포함), 상태 변경 로깅 헬퍼 및 커스텀 Span 생성 헬퍼 제공.
- 글로벌 오류 감지: `window.onerror`, `window.onunhandledrejection` + React `ErrorBoundary`.
- Zustand 텔레메트리 미들웨어: 액션 타입과 이전/이후 상태를 로깅.
- 네트워크 래퍼: `fetchClient`, `axios-client`가 요청/응답/에러, 소요시간, 헤더를 기록. `query-client`는 TanStack Query 훅의 성공/실패를 로깅.
- `TestDashboard` UI에서 모든 시나리오 버튼을 제공하여 네트워크/에러/상태 변경을 직접 발생시켜 확인.

## 사전 준비

- Node.js 18+ 권장
- 백엔드 API가 `http://localhost:8080`에서 동작해야 합니다. (스펙에 정의된 테스트 엔드포인트와 `/v1/logs` 수신 필요)

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 타입 체크 + 프로덕션 빌드
npm run build

# 린트
npm run lint
```

## 환경 변수 (.env 예시)

```env
VITE_API_URL=http://localhost:8080
VITE_OTEL_ENDPOINT=http://localhost:8080/v1/logs
VITE_ENV=development
VITE_SERVICE_NAME=vibe-frontend
VITE_SERVICE_VERSION=1.0.0
```

## 테스트 대상 API (Base URL: `VITE_API_URL`)

| Method | Path                | 목적                               |
| ------ | ------------------- | ---------------------------------- |
| GET    | `/api/test/success` | 200 OK 응답 확인 (Fetch)           |
| GET    | `/api/test/items`   | 아이템 목록 조회 (TanStack Query)  |
| POST   | `/api/test/items`   | 아이템 생성 (Axios)                |
| GET    | `/api/test/error/400` | 400 에러 시나리오 (Fetch)        |
| GET    | `/api/test/error/500` | 500 에러 시나리오 (Axios)        |
| POST   | `/v1/logs`          | OTel 로그 수집 엔드포인트          |

## Test Dashboard 사용법

`npm run dev` 실행 후 브라우저에서 버튼을 클릭해 시나리오를 트리거합니다.

- **Fetch API**: GET 200 / GET 400
- **Axios**: POST /api/test/items, GET 500
- **TanStack Query**: `/api/test/items` 조회 및 Invalidate & Refetch
- **Error & State**: Render Error(에러 강제 발생), Zustand Count 증가

각 동작 결과는 화면에 표시되며, OTel 로그/트레이스는 콘솔(개발) 또는 OTLP 엔드포인트(프로덕션)로 전송됩니다.

## 디렉토리 개요

- `src/lib`: Telemetry 초기화, 네트워크 래퍼, 쿼리 클라이언트, 글로벌 에러 핸들러
- `src/components`: `TestDashboard`, `ErrorBoundary`
- `src/services`: API 서비스 레이어
- `src/store`: Zustand 스토어 및 텔레메트리 미들웨어
- `src/types`: API 타입 정의

## 참고

- `telemetry.ts`에서 Fetch/XMLHttpRequest Instrumentation `ignoreUrls`로 `/v1/logs`, `/v1/traces` 요청은 추적하지 않습니다.
- 개발 환경에서는 콘솔에서도 로그를 확인할 수 있습니다. 프로덕션에서는 `VITE_OTEL_ENDPOINT`로 전송됩니다.
