import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAdminBookings, getAdminEvents, getAdminPayments, getAdminUsers, updateAdminUserStatus } from '@/modules/admin/api/admin.api';
import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';

vi.mock('@/services/api/api-client', () => ({ apiRequest: vi.fn() }));
const mockedApiRequest = vi.mocked(apiRequest);

describe('admin API', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
    mockedApiRequest.mockResolvedValue({
      success: true,
      message: 'Fetched',
      data: [],
      meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 0 },
    } as never);
  });

  it('uses the existing user management endpoints and passes filters', async () => {
    const params = { page: 2, pageSize: 10, role: 'ORGANIZER' as const, status: 'ACTIVE' as const };
    await getAdminUsers(params);
    expect(mockedApiRequest).toHaveBeenCalledWith({
      method: 'GET',
      url: API_ENDPOINTS.users.adminList,
      params,
    });
  });

  it('uses the admin events and bookings list endpoints', async () => {
    const params = { page: 1, pageSize: 20, search: 'conference' };
    await getAdminEvents(params);
    expect(mockedApiRequest).toHaveBeenLastCalledWith({
      method: 'GET',
      url: API_ENDPOINTS.events.adminList,
      params,
    });
    await getAdminBookings(params);
    expect(mockedApiRequest).toHaveBeenLastCalledWith({
      method: 'GET',
      url: API_ENDPOINTS.bookings.adminList,
      params,
    });
  });

  it('passes integer minor-unit amount bounds to the payment list endpoint', async () => {
    const params = { page: 1, pageSize: 10, currency: 'usd', minAmount: 1000, maxAmount: 5000 };
    await getAdminPayments(params);
    expect(mockedApiRequest).toHaveBeenCalledWith({ method: 'GET', url: API_ENDPOINTS.payments.adminList, params });
  });

  it('sends account status changes through the existing admin mutation route', async () => {
    await updateAdminUserStatus('user-1', { status: 'BLOCKED' });
    expect(mockedApiRequest).toHaveBeenCalledWith({
      method: 'PATCH',
      url: API_ENDPOINTS.users.adminStatus('user-1'),
      data: { status: 'BLOCKED' },
    });
  });
});
