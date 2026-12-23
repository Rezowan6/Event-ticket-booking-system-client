'use client';

import { useMutation } from '@tanstack/react-query';

import { authApi } from '@/modules/auth/api/auth.api';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { appToast } from '@/shared/components/feedback/toast';
import type { LoginRequest, RegisterRequest } from '@/shared/types/domain.types';
import { clearPrivateQueryCache } from '@/services/query/clear-private-query-cache';

export function useAuthActions() {
  const login = useMutation({
    mutationFn: async (payload: LoginRequest) => {
      const session = await authApi.login(payload);

      useAuthStore.getState().setAccessToken(session.data.accessToken);

      try {
        const response = await authApi.me();
        return response.data;
      } catch (error) {
        useAuthStore.getState().clearSession();
        throw error;
      }
    },

    onSuccess: (user) => {
      useAuthStore.getState().setUser(user);
      useAuthStore.getState().setInitialized(true);
      useAuthStore.getState().setBootstrapError(null);

      appToast.success('Login successful.');
    },

    onError: (error) => {
      appToast.error(error);
    },
  });

  const register = useMutation({
    mutationFn: (payload: RegisterRequest) => authApi.register(payload),

    onSuccess: () => {
      appToast.success('Registration successful. Please sign in.');
    },

    onError: (error) => {
      appToast.error(error);
    },
  });

  const logout = useMutation({
    mutationFn: () => authApi.logout(),

    onSuccess: () => {
      appToast.success('You have been logged out.');
    },

    onError: (error) => {
      appToast.error(error);
    },

    onSettled: () => {
      useAuthStore.getState().clearSession();
      clearPrivateQueryCache();
    },
  });

  return {
    login,
    register,
    logout,
  };
}
