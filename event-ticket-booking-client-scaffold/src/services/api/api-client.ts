import axios from 'axios';
import type { ApiResponse } from '@/shared/types/api.types';
import { getPublicEnv } from '@/shared/config/env';
import { getAccessToken } from './access-token';

const { apiBaseUrl } = getPublicEnv();

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15_000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

/**
 * Returns the server's `data` property.
 * Pagination metadata is available through `meta` in the full response
 * when callers need it.
 */
export async function apiRequest<T>(
  request: Parameters<typeof apiClient.request>[0],
): Promise<ApiResponse<T>> {
  const response = await apiClient.request<ApiResponse<T>>(request);
  return response.data;
}
