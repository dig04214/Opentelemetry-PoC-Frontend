import { QueryClient } from '@tanstack/react-query';
import { logError } from './telemetry-utils';
import { logger } from './telemetry';

/**
 * TanStack Query Client 설정
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5분
    },
    mutations: {
      onError: (error: Error) => {
        logError('Mutation Error', error, {
          context: 'TanStack Query Mutation',
        });
      },
      onSuccess: (data, variables, context) => {
        logger.info('Mutation Success', {
          context: 'TanStack Query Mutation',
          data: JSON.stringify(data),
        });
      },
    },
  },
});
