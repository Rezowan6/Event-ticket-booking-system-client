import axios, { type AxiosRequestConfig } from 'axios';
import type { ApiResponse } from '@/shared/types/api.types';
import { getPublicEnv } from '@/shared/config/env';
import { getAccessToken } from './access-token';

export const apiClient = axios.create({
  timeout: 15_000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  // Resolve environment lazily to avoid build-time env failures.
  config.baseURL ??= getPublicEnv().apiBaseUrl;

  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

export async function apiRequest<T>(request: AxiosRequestConfig): Promise<ApiResponse<T>> {
  const response = await apiClient.request<ApiResponse<T>>(request);
  return response.data;
}
