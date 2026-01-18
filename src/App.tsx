import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/query-client';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TestDashboard } from './components/TestDashboard';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <TestDashboard />
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;
