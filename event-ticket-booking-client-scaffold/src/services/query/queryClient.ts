import { QueryClient } from '@tanstack/react-query';
import { queryDefaults } from './queryDefaults';

let browserQueryClient: QueryClient | undefined;

function createQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: queryDefaults });
}

/**
 * A fresh QueryClient is used for each server render to prevent cross-request
 * cache leakage. The browser reuses one client for the lifetime of the app.
 */
export function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') {
    return createQueryClient();
  }

  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}
