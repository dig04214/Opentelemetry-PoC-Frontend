# OpenTelemetry 통합 React 애플리케이션 개발 계획

## 📋 프로젝트 개요
대규모 트래픽을 처리하는 글로벌 서비스의 프론트엔드 애플리케이션으로, OpenTelemetry를 완벽하게 통합하여 실시간 로그, 트레이스, 메트릭을 수집하는 시스템 구축.

---

## 🎯 1단계: 프로젝트 초기 설정 및 의존성 설치

### 1.1 필수 패키지 설치
```bash
# Core Dependencies
npm install react react-dom zustand axios @tanstack/react-query

# OpenTelemetry Core
npm install @opentelemetry/api @opentelemetry/sdk-logs @opentelemetry/sdk-trace-web @opentelemetry/resources

# OpenTelemetry Exporters
npm install @opentelemetry/exporter-logs-otlp-http @opentelemetry/exporter-trace-otlp-http

# OpenTelemetry Instrumentation
npm install @opentelemetry/instrumentation @opentelemetry/instrumentation-fetch @opentelemetry/instrumentation-xml-http-request

# Development Dependencies
npm install -D @types/react @types/react-dom typescript tailwindcss postcss autoprefixer
```

### 1.2 환경 변수 설정 (.env)
```env
VITE_API_URL=http://localhost:8080
VITE_OTEL_ENDPOINT=http://localhost:8080/v1/logs
VITE_ENV=development
VITE_SERVICE_NAME=vibe-frontend
VITE_SERVICE_VERSION=1.0.0
```

### 1.3 Tailwind CSS 설정
- `tailwind.config.js` 생성
- `postcss.config.js` 생성
- CSS에 Tailwind directives 추가

---

## 🔧 2단계: OpenTelemetry 핵심 인프라 구축

### 2.1 Telemetry 초기화 (`src/lib/telemetry.ts`)

#### 구현 요소:
1. **Resource 설정**
   - `service.name`: VITE_SERVICE_NAME
   - `service.version`: VITE_SERVICE_VERSION
   - `deployment.environment`: dev/prod
   - `service.instance.id`: 브라우저 세션 식별자

2. **LoggerProvider 설정**
   - Development: `ConsoleLogRecordExporter`
   - Production: `BatchLogRecordProcessor` + `OTLPLogExporter`
   - 로그 레벨 필터링 (DEBUG, INFO, WARN, ERROR)

3. **TracerProvider 설정**
   - Web Tracer 초기화
   - Span 수집 및 전송

4. **Auto Instrumentation**
   ```typescript
   - FetchInstrumentation: 
     * ignoreUrls: [/\/v1\/logs/, /\/v1\/traces/]
     * propagateTraceHeaderCorsUrls 설정
   - XMLHttpRequestInstrumentation:
     * Axios 요청 자동 추적
   ```

5. **Custom Logger 생성**
   ```typescript
   export const logger = {
     debug: (message, attributes?) => {},
     info: (message, attributes?) => {},
     warn: (message, attributes?) => {},
     error: (message, attributes?) => {},
   }
   ```

### 2.2 Telemetry Utils (`src/lib/telemetry-utils.ts`)
- `logNetworkRequest`: HTTP 요청 로그
- `logNetworkResponse`: HTTP 응답 로그
- `logError`: 에러 상세 로그 (Stack Trace 포함)
- `logStateChange`: 상태 변경 로그
- `createSpan`: 커스텀 Span 생성 헬퍼

---

## 🌐 3단계: 네트워크 레이어 구축

### 3.1 Fetch API Wrapper (`src/lib/fetch-client.ts`)
```typescript
- OTel 로그 자동 추가
- 요청/응답 인터셉터
- 에러 핸들링 및 로깅
- TypeScript 타입 안전성
```

### 3.2 Axios Instance (`src/lib/axios-client.ts`)
```typescript
- Base URL 설정
- Request Interceptor: 요청 시작 로그
- Response Interceptor: 응답/에러 로그
- OTel Attributes 자동 추가
```

### 3.3 TanStack Query 설정 (`src/lib/query-client.ts`)
```typescript
- QueryClient 생성
- Default options 설정
- onError: 전역 에러 핸들러
- onSuccess: 성공 로그
- onSettled: 요청 완료 로그
```

---

## 🏪 4단계: 상태 관리 (Zustand + OTel)

### 4.1 Telemetry Middleware (`src/store/telemetry-middleware.ts`)
```typescript
- 상태 변경 감지
- Before/After Snapshot
- Action Type 추출
- OTel 로그 전송
```

### 4.2 Test Store (`src/store/test-store.ts`)
```typescript
interface TestState {
  count: number;
  items: any[];
  increment: () => void;
  setItems: (items: any[]) => void;
}

- Telemetry Middleware 적용
- Devtools 연동 (optional)
```

---

## 🛡️ 5단계: 전역 에러 처리

### 5.1 Global Error Handler (`src/lib/error-handler.ts`)
```typescript
1. window.onerror 리스너
   - 에러 메시지, 파일명, 라인, 컬럼 수집
   - Stack Trace 추출
   - OTel 에러 로그 전송

2. window.onunhandledrejection 리스너
   - Promise rejection 감지
   - Reason 추출 및 로깅

3. setupGlobalErrorHandlers() 함수
   - 앱 초기화 시 호출
```

### 5.2 React Error Boundary (`src/components/ErrorBoundary.tsx`)
```typescript
- componentDidCatch: React 에러 캐치
- OTel 로그 전송
- Fallback UI 표시
- 에러 복구 메커니즘
```

---

## 🎨 6단계: UI 컴포넌트 개발

### 6.1 Test Dashboard (`src/components/TestDashboard.tsx`)

#### 레이아웃 구조:
```
┌─────────────────────────────────────────┐
│  🧪 OpenTelemetry Test Dashboard        │
├─────────────────────────────────────────┤
│  📡 Fetch API Tests                     │
│  [GET 200] [GET 400]                    │
│  Result: ...                            │
├─────────────────────────────────────────┤
│  📮 Axios Tests                         │
│  [POST Data] [GET 500]                  │
│  Result: ...                            │
├─────────────────────────────────────────┤
│  🔄 TanStack Query Tests                │
│  [Fetch Items] [Invalidate & Refetch]   │
│  Items: [...]                           │
├─────────────────────────────────────────┤
│  ⚠️ Error & State Tests                 │
│  [Render Error] [Zustand Count: 0]     │
│  Result: ...                            │
└─────────────────────────────────────────┘
```

#### 구현 기능:

**1. Fetch API 테스트 섹션**
```typescript
- handleFetchSuccess(): GET /api/test/success
- handleFetch400(): GET /api/test/error/400
- 결과를 state에 저장하여 화면에 표시
```

**2. Axios 테스트 섹션**
```typescript
- handleAxiosPost(): POST /api/test/items { name: "New Item" }
- handleAxios500(): GET /api/test/error/500
- try-catch로 에러 핸들링
```

**3. TanStack Query 테스트 섹션**
```typescript
- useQuery: queryKey ['items'], queryFn: GET /api/test/items
- invalidateQueries 버튼: 쿼리 무효화 후 자동 refetch
- isLoading, isError 상태 표시
```

**4. Error & State 테스트 섹션**
```typescript
- handleRenderError(): throw new Error("Test Error")
- Zustand count 표시 및 increment 버튼
```

### 6.2 공통 컴포넌트
- `Button.tsx`: 재사용 가능한 버튼 컴포넌트
- `Card.tsx`: 테스트 섹션 래퍼
- `LoadingSpinner.tsx`: 로딩 인디케이터

---

## 🚀 7단계: 앱 통합 및 초기화

### 7.1 Main Entry (`src/main.tsx`)
```typescript
1. Telemetry 초기화 (최우선)
2. Global Error Handlers 설정
3. React 앱 렌더링
4. StrictMode 적용
```

### 7.2 App Component (`src/App.tsx`)
```typescript
1. QueryClientProvider로 TanStack Query 설정
2. ErrorBoundary로 앱 전체 감싸기
3. TestDashboard 렌더링
4. Layout 및 스타일링
```

---

## 📝 8단계: API 인터페이스 정의

### 8.1 API Types (`src/types/api.ts`)
```typescript
interface SuccessResponse {
  message: string;
  timestamp: string;
}

interface Item {
  id: number;
  name: string;
  createdAt: string;
}

interface ErrorResponse {
  error: string;
  status: number;
  timestamp: string;
}
```

### 8.2 API Service (`src/services/api.ts`)
```typescript
export const testApi = {
  getSuccess: () => fetch('/api/test/success'),
  getItems: () => fetch('/api/test/items'),
  createItem: (data) => axios.post('/api/test/items', data),
  get400Error: () => fetch('/api/test/error/400'),
  get500Error: () => axios.get('/api/test/error/500'),
};
```

---

## 🧪 9단계: 테스트 및 검증

### 9.1 기능 테스트 체크리스트
- [ ] Fetch API 200 성공 응답
- [ ] Fetch API 400 에러 처리
- [ ] Axios POST 데이터 전송
- [ ] Axios 500 에러 처리
- [ ] TanStack Query 데이터 페칭
- [ ] Query 무효화 및 refetch
- [ ] React Error Boundary 동작
- [ ] Zustand 상태 변경 로깅
- [ ] Global Error Handler 동작

### 9.2 OTel 로그 검증
- [ ] 브라우저 콘솔에 로그 출력 (Dev)
- [ ] 서버 `/v1/logs` 엔드포인트로 전송 (Prod)
- [ ] `/v1/logs` 요청이 무한 루프에 빠지지 않음
- [ ] 모든 HTTP 요청이 추적됨
- [ ] 에러 Stack Trace 포함됨
- [ ] Zustand 상태 변경이 로깅됨

---

## 📦 10단계: 빌드 및 배포 준비

### 10.1 환경별 설정
```typescript
// .env.development
VITE_ENV=development
VITE_API_URL=http://localhost:8080
VITE_OTEL_ENDPOINT=http://localhost:8080/v1/logs

// .env.production
VITE_ENV=production
VITE_API_URL=https://api.production.com
VITE_OTEL_ENDPOINT=https://api.production.com/v1/logs
```

### 10.2 빌드 스크립트
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx",
    "type-check": "tsc --noEmit"
  }
}
```

---

## 🔍 주요 주의사항

### ⚠️ Critical Issues
1. **무한 루프 방지**
   - `ignoreUrls`에 `/v1/logs`, `/v1/traces` 반드시 추가
   - OTel 전송 요청 자체는 로깅하지 않음

2. **에러 처리**
   - 모든 네트워크 요청에 try-catch
   - 에러 객체를 직렬화하여 로그 전송
   - Stack Trace 정보 보존

3. **성능 고려**
   - BatchLogRecordProcessor 사용 (운영 환경)
   - 로그 샘플링 고려 (대규모 트래픽 시)
   - 불필요한 로그 최소화

### 📌 Best Practices
1. TypeScript Strict Mode 활용
2. 타입 안전성 보장
3. 코드 재사용성 극대화
4. 명확한 에러 메시지
5. 적절한 로그 레벨 사용

---

## 📂 최종 디렉토리 구조

```
src/
├── main.tsx                      # 앱 엔트리 포인트
├── App.tsx                       # 루트 컴포넌트
├── components/
│   ├── TestDashboard.tsx         # 메인 테스트 UI
│   ├── ErrorBoundary.tsx         # 에러 경계
│   ├── Button.tsx                # 공통 버튼
│   └── Card.tsx                  # 공통 카드
├── lib/
│   ├── telemetry.ts              # OTel 핵심 설정
│   ├── telemetry-utils.ts        # OTel 유틸리티
│   ├── fetch-client.ts           # Fetch wrapper
│   ├── axios-client.ts           # Axios instance
│   ├── query-client.ts           # TanStack Query 설정
│   └── error-handler.ts          # 전역 에러 핸들러
├── store/
│   ├── test-store.ts             # Zustand store
│   └── telemetry-middleware.ts   # Zustand 미들웨어
├── services/
│   └── api.ts                    # API 서비스 레이어
├── types/
│   └── api.ts                    # API 타입 정의
└── assets/                       # 정적 파일
```

---

## 🎯 구현 우선순위

### Phase 1: 기반 구축 (Day 1-2)
1. ✅ 프로젝트 초기 설정
2. ✅ 의존성 설치
3. ✅ OpenTelemetry 핵심 설정
4. ✅ 네트워크 레이어 구축

### Phase 2: 핵심 기능 (Day 3-4)
1. ✅ Zustand + Telemetry 통합
2. ✅ 전역 에러 처리
3. ✅ Test Dashboard UI
4. ✅ API 서비스 레이어

### Phase 3: 테스트 & 검증 (Day 5)
1. ✅ 기능 테스트
2. ✅ OTel 로그 검증
3. ✅ 에러 시나리오 테스트
4. ✅ 성능 최적화

### Phase 4: 마무리 (Day 6)
1. ✅ 문서화
2. ✅ 빌드 최적화
3. ✅ 배포 준비
4. ✅ 최종 검수

---

## 📚 참고 자료

- [OpenTelemetry JS Web SDK](https://opentelemetry.io/docs/instrumentation/js/getting-started/browser/)
- [TanStack Query v5](https://tanstack.com/query/latest)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## ✅ 완료 조건

프로젝트가 성공적으로 완료되었다고 판단하는 기준:

1. ✅ 모든 API 엔드포인트가 정상 동작
2. ✅ OTel 로그가 브라우저 콘솔과 서버에 정상 전송
3. ✅ 무한 루프 없이 안정적으로 동작
4. ✅ 모든 에러가 적절히 처리되고 로깅됨
5. ✅ Zustand 상태 변경이 추적됨
6. ✅ TypeScript 컴파일 에러 없음
7. ✅ Production 빌드 성공
8. ✅ 성능 이슈 없음

---

## 🚀 시작하기

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 시작
npm run dev

# 3. 브라우저에서 확인
http://localhost:5173

# 4. 백엔드 API 서버 실행 (별도)
# Spring Boot 서버가 localhost:8080에서 실행 중이어야 함
```

---

**이 계획서를 기반으로 단계별로 구현을 진행하면 OpenTelemetry가 완벽하게 통합된 엔터프라이즈급 React 애플리케이션을 완성할 수 있습니다.**
