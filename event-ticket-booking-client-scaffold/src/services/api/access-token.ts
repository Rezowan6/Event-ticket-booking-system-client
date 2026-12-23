let accessToken: string | null = null;

/**
 * Access token exists only in JavaScript memory.
 * Never persist it to localStorage, sessionStorage or cookies.
 */
export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
}
