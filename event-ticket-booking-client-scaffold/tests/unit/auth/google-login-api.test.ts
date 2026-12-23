import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authApi } from '@/modules/auth/api/auth.api';
import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';

vi.mock('@/services/api/api-client', () => ({
  apiRequest: vi.fn(),
}));

const mockedApiRequest = vi.mocked(apiRequest);

describe('Google login API', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
    mockedApiRequest.mockResolvedValue({
      success: true,
      message: 'Google login successful',
      data: { accessToken: 'test-access-token' },
    } as never);
  });

  it('sends the Google ID token to the server auth endpoint', async () => {
    const payload = { idToken: 'google-id-token' };

    await authApi.googleLogin(payload);

    expect(mockedApiRequest).toHaveBeenCalledWith({
      method: 'POST',
      url: API_ENDPOINTS.auth.google,
      data: payload,
    });
  });
});
