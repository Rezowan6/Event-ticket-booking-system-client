import { afterEach, describe, expect, it } from 'vitest';

import { useAuthStore } from '@/modules/auth/store/auth.store';
import { getAccessToken } from '@/services/api/access-token';

describe('auth store', () => {
  afterEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('keeps access token synchronized with memory token storage', () => {
    useAuthStore.getState().setAccessToken('test-access-token');

    expect(useAuthStore.getState().accessToken).toBe('test-access-token');
    expect(getAccessToken()).toBe('test-access-token');
  });

  it('clears user and access token when session is cleared', () => {
    useAuthStore.getState().setAccessToken('test-access-token');

    useAuthStore.getState().clearSession();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(getAccessToken()).toBeNull();
    expect(useAuthStore.getState().isInitialized).toBe(true);
  });
});
