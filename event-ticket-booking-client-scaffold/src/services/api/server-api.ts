import 'server-only';

import { getPublicEnv } from '@/shared/config/env';
import type { ApiResponse } from '@/shared/types/api.types';

export class ServerApiError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ServerApiError';
    this.status = status;
    this.code = code;
  }
}

export async function serverApiRequest<T>(
  path: string,
  options: { searchParams?: Record<string, string | number | boolean | undefined>; revalidate?: number } = {},
): Promise<ApiResponse<T>> {
  const { apiBaseUrl } = getPublicEnv();
  const url = new URL(`${apiBaseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`);
  Object.entries(options.searchParams ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    ...(options.revalidate !== undefined ? { next: { revalidate: options.revalidate } } : { cache: 'no-store' }),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const payload = typeof body === 'object' && body !== null ? body : {};
    const message = 'message' in payload && typeof payload.message === 'string' ? payload.message : 'Unable to fetch public data.';
    const code = 'code' in payload && typeof payload.code === 'string' ? payload.code : undefined;
    throw new ServerApiError(message, response.status, code);
  }
  return body as ApiResponse<T>;
}
