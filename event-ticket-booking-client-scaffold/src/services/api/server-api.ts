import 'server-only';

import { getPublicEnv } from '@/shared/config/env';
import type { ApiResponse } from '@/shared/types/api.types';

export async function serverApiRequest<T>(
  path: string,
  options: {
    searchParams?: Record<string, string | number | boolean | undefined>;
    revalidate?: number;
  } = {},
): Promise<ApiResponse<T>> {
  const { apiBaseUrl } = getPublicEnv();

  const url = new URL(`${apiBaseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`);

  Object.entries(options.searchParams ?? {}).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    ...(options.revalidate !== undefined
      ? { next: { revalidate: options.revalidate } }
      : { cache: 'no-store' }),
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : 'Unable to fetch public data.';

    throw new Error(message);
  }

  return body as ApiResponse<T>;
}
