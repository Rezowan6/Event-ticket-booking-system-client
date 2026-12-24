'use client';

import axios from 'axios';

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';

import { authApi } from '@/modules/auth/api/auth.api';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { normalizeApiError } from '@/services/api/api-error';

interface AuthBootstrapContextValue {
  retryBootstrap: () => Promise<void>;
}

const AuthBootstrapContext = createContext<AuthBootstrapContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const startedRef = useRef(false);

  const retryBootstrap = useCallback(async () => {
    const store = useAuthStore.getState();

    store.setBootstrapping(true);
    store.setBootstrapError(null);

    try {
      // Shared refresh pipeline.
      // It also saves the new access token in memory.
      await authApi.refresh();

      // Always load the user from the server.
      const currentUser = await authApi.me();

      useAuthStore.getState().setUser(currentUser.data);
      useAuthStore.getState().setInitialized(true);
      useAuthStore.getState().setBootstrapError(null);
    } catch (error) {
      // Login/logout may have changed the session while refresh
      // was running. Do not overwrite the newer authentication state.
      if (axios.isCancel(error)) {
        return;
      }

      const apiError = normalizeApiError(error);

      if (apiError.status === 401) {
        useAuthStore.getState().clearSession();
      } else {
        // Network/5xx/configuration errors are recoverable.
        useAuthStore.getState().setBootstrapError(apiError.message);

        useAuthStore.getState().setInitialized(true);
      }
    } finally {
      useAuthStore.getState().setBootstrapping(false);
    }
  }, []);

  useEffect(() => {
    if (startedRef.current) return;

    startedRef.current = true;

    void retryBootstrap();
  }, [retryBootstrap]);

  return (
    <AuthBootstrapContext.Provider value={{ retryBootstrap }}>
      {children}
    </AuthBootstrapContext.Provider>
  );
}

export function useAuthBootstrap(): AuthBootstrapContextValue {
  const context = useContext(AuthBootstrapContext);

  if (!context) {
    throw new Error('useAuthBootstrap must be used inside AuthProvider');
  }

  return context;
}
