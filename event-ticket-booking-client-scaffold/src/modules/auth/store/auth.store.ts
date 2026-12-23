import { create } from 'zustand';
import type { PublicUser } from '@/shared/types/domain.types';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken as updateAccessToken,
} from '@/services/api/access-token';

interface AuthState {
  accessToken: string | null;
  user: PublicUser | null;
  isInitialized: boolean;
  isBootstrapping: boolean;
  bootstrapError: string | null;

  setAccessToken: (token: string | null) => void;
  setUser: (user: PublicUser | null) => void;
  setInitialized: (value: boolean) => void;
  setBootstrapping: (value: boolean) => void;
  setBootstrapError: (message: string | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: getAccessToken(),
  user: null,
  isInitialized: false,
  isBootstrapping: false,
  bootstrapError: null,

  setAccessToken: (token) => {
    updateAccessToken(token);
    set({ accessToken: token });
  },

  setUser: (user) => set({ user }),

  setInitialized: (value) => set({ isInitialized: value }),

  setBootstrapping: (value) => set({ isBootstrapping: value }),

  setBootstrapError: (message) => set({ bootstrapError: message }),

  clearSession: () => {
    clearAccessToken();

    set({
      accessToken: null,
      user: null,
      isInitialized: true,
      isBootstrapping: false,
      bootstrapError: null,
    });
  },
}));
