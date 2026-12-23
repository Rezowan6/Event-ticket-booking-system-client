import { getQueryClient } from './queryClient';

export function clearPrivateQueryCache(): void {
  const queryClient = getQueryClient();

  queryClient.removeQueries({
    predicate: (query) => query.meta?.scope === 'private',
  });
}
