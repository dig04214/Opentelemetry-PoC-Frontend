import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// OpenTelemetry 초기화 (최우선)
import './lib/telemetry';

// 전역 에러 핸들러 설정
import { setupGlobalErrorHandlers } from './lib/error-handler';

// 전역 에러 핸들러 초기화
setupGlobalErrorHandlers();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
