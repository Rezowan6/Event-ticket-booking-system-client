import { afterEach, describe, expect, it } from 'vitest';
import { clearAccessToken, getAccessToken, setAccessToken } from '@/services/api/access-token';

describe('access token storage security', () => {
  afterEach(() => {
    clearAccessToken();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('keeps access tokens in module memory, not browser storage', () => {
    setAccessToken('short-lived-access-token');

    expect(getAccessToken()).toBe('short-lived-access-token');
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(sessionStorage.getItem('accessToken')).toBeNull();
  });

  it('invalidates the in-memory token on logout', () => {
    setAccessToken('short-lived-access-token');
    clearAccessToken();

    expect(getAccessToken()).toBeNull();
  });
});
