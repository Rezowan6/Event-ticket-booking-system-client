'use client';

import { useMutation } from '@tanstack/react-query';

import { authApi } from '@/modules/auth/api/auth.api';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { appToast } from '@/shared/components/feedback/toast';
import type {
  AuthSessionData,
  GoogleLoginRequest,
  LoginRequest,
  PublicUser,
  RegisterRequest,
} from '@/shared/types/domain.types';
import { clearPrivateQueryCache } from '@/services/query/clear-private-query-cache';

/**
 * Password and Google login share the same server-authoritative session flow:
 * save the access token in memory, then load the current user from /auth/me.
 */
async function resolveAuthenticatedUser(session: AuthSessionData): Promise<PublicUser> {
  useAuthStore.getState().setAccessToken(session.accessToken);

  try {
    const response = await authApi.me();
    return response.data;
  } catch (error) {
    useAuthStore.getState().clearSession();
    throw error;
  }
}

function storeAuthenticatedUser(user: PublicUser): void {
  useAuthStore.getState().setUser(user);
  useAuthStore.getState().setInitialized(true);
  useAuthStore.getState().setBootstrapError(null);
}

export function useAuthActions() {
  const login = useMutation({
    mutationFn: async (payload: LoginRequest) => {
      const session = await authApi.login(payload);
      return resolveAuthenticatedUser(session.data);
    },

    onSuccess: (user) => {
      storeAuthenticatedUser(user);
      appToast.success('Login successful.');
    },

    onError: (error) => {
      appToast.error(error);
    },
  });

  const googleLogin = useMutation({
    mutationFn: async (payload: GoogleLoginRequest) => {
      const session = await authApi.googleLogin(payload);
      return resolveAuthenticatedUser(session.data);
    },

    onSuccess: (user) => {
      storeAuthenticatedUser(user);
      appToast.success('Google sign-in successful.');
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
    googleLogin,
    register,
    logout,
  };
}
