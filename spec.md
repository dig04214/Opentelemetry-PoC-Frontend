너는 대규모 트래픽을 처리하는 글로벌 서비스의 수석 프론트엔드 엔지니어야.
아래 기술 스택과 상세 요구사항을 기반으로 **OpenTelemetry(OTel)가 완벽하게 통합된 React 애플리케이션**을 작성해줘.
특히, 사전에 정의된 **API 명세(OpenAPI)**를 정확히 준수하여 네트워크 테스트 코드를 작성해야 해.

## 1. 프로젝트 스펙
- **Build:** Vite (Latest)
- **Language:** TypeScript (Strict Mode)
- **Core:** React 18+
- **State:** Zustand
- **Network:** Fetch API, Axios, TanStack Query (v5)
- **Styling:** Tailwind CSS
- **Telemetry:** OpenTelemetry JS Web SDK (`@opentelemetry/sdk-logs`, `@opentelemetry/sdk-trace-web`, `@opentelemetry/exporter-logs-otlp-http`, `@opentelemetry/instrumentation-fetch`, `@opentelemetry/instrumentation-xml-http-request`)

## 2. API 명세 (준수 필수)
테스트 페이지 구현 시 아래 API 엔드포인트를 호출해야 해. (Base URL: `http://localhost:8080`)
- **GET** `/api/test/success`: 200 OK 테스트
- **GET** `/api/test/items`: 리스트 데이터 조회 (TanStack Query용)
- **POST** `/api/test/items`: 데이터 생성 (Axios Mutation용)
- **GET** `/api/test/error/400`: 400 Bad Request 에러 테스트
- **GET** `/api/test/error/500`: 500 Internal Server Error 테스트
- **POST** `/v1/logs`: OTel 로그 전송 대상 (Spring Boot 수신)

## 3. 상세 구현 요구사항

### A. OpenTelemetry Core (`src/lib/telemetry.ts`)
- **Resource & Env:**
  - `service.name`, `service.version`, `deployment.environment` (dev/prod) 태그를 Resource에 기본적으로 포함해.
  - `.env` 파일의 `VITE_API_URL`과 `VITE_OTEL_ENDPOINT`를 사용하여 엔드포인트를 설정해.
- **LogProcessor:**
  - 개발(Dev): `ConsoleLogRecordExporter` (브라우저 콘솔 확인용)
  - 배포(Prod): `BatchLogRecordProcessor` + `OTLPLogExporter` (서버 `/v1/logs`로 전송)
- **Auto Instrumentation:**
  - `FetchInstrumentation`: `ignoreUrls` 옵션을 사용하여 `/v1/logs`로 가는 요청은 추적에서 반드시 제외해야 해 (무한 루프 방지).
  - `XMLHttpRequestInstrumentation`: Axios 요청 추적.
  - `ConsoleInstrumentation`: console.log/error 수집.

### B. 전역 에러 및 상태 감지
- **Global Error Handler:** `window.onerror`, `window.onunhandledrejection`을 리스닝하여 에러 객체(Stack Trace 포함)를 OTel 로그로 전송.
- **Zustand Middleware:** 상태 변경 시 `actionType`, `prevState`, `nextState`를 태그(Attributes)로 담아 OTel로 전송하는 미들웨어 구현.

### C. 네트워크 및 기능 테스트 대시보드 (`TestDashboard.tsx`)
사용자가 직접 기능을 검증할 수 있도록 아래 시나리오를 구현한 UI를 만들어줘.

1.  **Fetch API 테스트**
    - [GET 200] 버튼: `/api/test/success` 호출
    - [GET 400] 버튼: `/api/test/error/400` 호출 (Client Error 로그 확인)
2.  **Axios 테스트**
    - [POST Data] 버튼: `/api/test/items`에 JSON `{ name: "New Item" }` 전송
    - [GET 500] 버튼: `/api/test/error/500` 호출 (Server Error 로그 확인)
3.  **TanStack Query 테스트**
    - `useQuery`로 `/api/test/items` 데이터 조회 및 화면 표시.
    - [Invalidate & Refetch] 버튼: 쿼리 키 무효화 후 자동 재요청 로그 확인.
4.  **Error & State 테스트**
    - [Render Error] 버튼: 강제로 에러를 throw하여 Error Boundary 및 Global Handler 동작 확인.
    - [Zustand Count] 버튼: 카운터 증가 시 상태 변경 로그 전송 확인.

## 4. 작성 가이드
- **Ignore OTel Calls:** OTel이 로그를 전송하는 요청(`/v1/logs`) 자체를 다시 로그로 남기지 않도록 `ignoreUrls` 설정에 주의해줘.
- **Visual Feedback:** 요청 결과(성공/실패/데이터)를 화면에 간단히 표시해줘.
- **Dependencies:** `npm install` 명령어와 필요한 패키지 리스트를 가장 먼저 제공해줘.

위 내용을 바탕으로 바로 실행 가능한 코드를 작성해줘.