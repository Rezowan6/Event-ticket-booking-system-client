import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

import type { ApiResponse } from '@/shared/types/api.types';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import { getPublicEnv } from '@/shared/config/env';

import { getAccessToken, getAccessTokenVersion } from './access-token';

import { useAuthStore } from '@/modules/auth/store/auth.store';
import { clearPrivateQueryCache } from '@/services/query/clear-private-query-cache';

export const apiClient = axios.create({
  timeout: 15_000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;

  const excludedEndpoints = [
    API_ENDPOINTS.auth.register,
    API_ENDPOINTS.auth.login,
    API_ENDPOINTS.auth.google,
    API_ENDPOINTS.auth.refresh,
    API_ENDPOINTS.auth.logout,
  ];

  return excludedEndpoints.some((endpoint) => url.includes(endpoint));
}

apiClient.interceptors.request.use((config) => {
  config.baseURL ??= getPublicEnv().apiBaseUrl;

  const token = getAccessToken();

  config._sentTokenVersion = getAccessTokenVersion();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    const startingVersion = getAccessTokenVersion();

    refreshPromise = (async () => {
      const response = await axios.post<ApiResponse<{ accessToken: string }>>(
        `${getPublicEnv().apiBaseUrl}${API_ENDPOINTS.auth.refresh}`,
        undefined,
        {
          withCredentials: true,
          timeout: 15_000,
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        },
      );

      // Logout/login happened while refresh was in progress.
      // Never restore a stale session.
      if (getAccessTokenVersion() !== startingVersion) {
        throw new axios.CanceledError('Authentication session changed');
      }

      const token = response.data.data.accessToken;

      useAuthStore.getState().setAccessToken(token);

      return token;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,

  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const config = error.config as InternalAxiosRequestConfig | undefined;

    if (error.response?.status !== 401 || !config || config._retry || isAuthEndpoint(config.url)) {
      return Promise.reject(error);
    }

    config._retry = true;

    // Another request may already have refreshed the token.
    const currentVersion = getAccessTokenVersion();

    if (config._sentTokenVersion !== currentVersion) {
      const currentToken = getAccessToken();

      if (!currentToken) {
        return Promise.reject(error);
      }

      config.headers.Authorization = `Bearer ${currentToken}`;

      return apiClient.request(config);
    }

    try {
      const newToken = await refreshAccessToken();

      config.headers.Authorization = `Bearer ${newToken}`;

      return apiClient.request(config);
    } catch (refreshError) {
      // Only a definitive 401 means the refresh session is invalid.
      // Network errors and 5xx must not force a logout.
      if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
        useAuthStore.getState().clearSession();
        clearPrivateQueryCache();
      }

      return Promise.reject(refreshError);
    }
  },
);

export async function apiRequest<T>(request: AxiosRequestConfig): Promise<ApiResponse<T>> {
  const response = await apiClient.request<ApiResponse<T>>(request);

  return response.data;
}
