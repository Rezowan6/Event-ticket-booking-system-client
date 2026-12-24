import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

import type { ApiResponse } from '@/shared/types/api.types';
import type { AuthSessionData } from '@/shared/types/domain.types';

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

type RefreshResponse = ApiResponse<AuthSessionData>;

type RefreshLockManager = {
  request<T>(name: string, options: { mode: 'exclusive' }, callback: () => Promise<T>): Promise<T>;
};

const REFRESH_LOCK_NAME = 'event-ticket-booking-auth-refresh';

let refreshPromise: Promise<RefreshResponse> | null = null;

/**
 * Send the refresh request using the HttpOnly refresh cookie.
 */
async function performRefreshRequest(): Promise<RefreshResponse> {
  const response = await axios.post<RefreshResponse>(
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

  return response.data;
}

/**
 * Prevent multiple tabs from rotating the same refresh token
 * simultaneously.
 *
 * Web Locks are shared between tabs belonging to the same origin.
 */
async function requestRefreshWithLock(): Promise<RefreshResponse> {
  const lockManager =
    typeof navigator !== 'undefined'
      ? (
          navigator as Navigator & {
            locks?: RefreshLockManager;
          }
        ).locks
      : undefined;

  if (!lockManager) {
    return performRefreshRequest();
  }

  return lockManager.request(REFRESH_LOCK_NAME, { mode: 'exclusive' }, performRefreshRequest);
}

/**
 * Single refresh pipeline shared by:
 * - AuthProvider bootstrap
 * - Axios response interceptor
 *
 * Also protects against restoring an old session after logout/login.
 */
export function refreshAuthSession(): Promise<RefreshResponse> {
  if (!refreshPromise) {
    const startingVersion = getAccessTokenVersion();

    refreshPromise = (async () => {
      const response = await requestRefreshWithLock();

      if (getAccessTokenVersion() !== startingVersion) {
        throw new axios.CanceledError('Authentication session changed');
      }

      const accessToken = response.data?.accessToken;

      if (!accessToken) {
        throw new Error('Refresh endpoint did not return an access token.');
      }

      // Keep the token in memory only.
      useAuthStore.getState().setAccessToken(accessToken);

      return response;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function refreshAccessToken(): Promise<string> {
  const response = await refreshAuthSession();

  return response.data.accessToken;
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
      // Only an actual refresh 401 invalidates the local session.
      // Network errors and 5xx errors must not force logout.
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
