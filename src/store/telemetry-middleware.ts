import { logStateChange } from '../lib/telemetry-utils';
import type { StateCreator, StoreMutatorIdentifier } from 'zustand';

type TelemetryMiddleware = <
  T,
  Mps extends [StoreMutatorIdentifier, unknown][] = [],
  Mcs extends [StoreMutatorIdentifier, unknown][] = []
>(
  storeInitializer: StateCreator<T, Mps, Mcs>,
  storeName?: string
) => StateCreator<T, Mps, Mcs>;

type TelemetryMiddlewareImpl = <T>(
  storeInitializer: StateCreator<T, [], []>,
  storeName?: string
) => StateCreator<T, [], []>;

/**
 * Zustand Telemetry Middleware
 * 상태 변경을 감지하고 OpenTelemetry 로그로 전송
 */
const telemetryMiddlewareImpl: TelemetryMiddlewareImpl = (storeInitializer, storeName = 'unknown') => {
  return (set, get, store) => {
    const wrappedSet: typeof set = (...args) => {
      const prevState = get();
      
      set(...args);
      
      const nextState = get();
      
      // 액션 타입 추출 (함수 이름 또는 'setState')
      const actionType = typeof args[0] === 'function' 
        ? args[0].name || 'setState'
        : 'setState';

      // 상태 변경 로그
      logStateChange(storeName, actionType, prevState, nextState);
    };

    store.setState = wrappedSet;

    return storeInitializer(wrappedSet, get, store);
  };
};

export const telemetryMiddleware = telemetryMiddlewareImpl as unknown as TelemetryMiddleware;
