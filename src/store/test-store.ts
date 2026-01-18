import { create } from 'zustand';
import { telemetryMiddleware } from './telemetry-middleware';

interface TestState {
  count: number;
  items: string[];
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  setItems: (items: string[]) => void;
  addItem: (item: string) => void;
}

/**
 * 테스트용 Zustand Store (Telemetry Middleware 적용)
 */
export const useTestStore = create<TestState>()(
  telemetryMiddleware(
    (set) => ({
      count: 0,
      items: [],
      
      increment: () => set((state) => ({ count: state.count + 1 })),
      
      decrement: () => set((state) => ({ count: state.count - 1 })),
      
      reset: () => set({ count: 0 }),
      
      setItems: (items: string[]) => set({ items }),
      
      addItem: (item: string) => set((state) => ({ 
        items: [...state.items, item] 
      })),
    }),
    'testStore'
  )
);
