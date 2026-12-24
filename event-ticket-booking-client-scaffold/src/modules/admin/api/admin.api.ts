import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type { PaginatedResult } from '@/shared/types/api.types';
import type { PublicUser } from '@/shared/types/domain.types';
import type { AdminBooking, AdminDashboard, AdminEvent, AdminListParams, AdminPayment, AdminRefundResult, UpdateAdminUserRole, UpdateAdminUserStatus } from '../types/admin.types';

function requireMeta<T>(data: T[], meta: PaginatedResult<T>['meta'] | undefined): PaginatedResult<T> {
  if (!meta) throw new Error('The admin API returned an invalid pagination response.');
  return { data, meta };
}
export async function getAdminDashboard(): Promise<AdminDashboard> {
  const response = await apiRequest<AdminDashboard>({ method: 'GET', url: API_ENDPOINTS.dashboard.me });
  return response.data;
}
export async function getAdminUsers(params: AdminListParams): Promise<PaginatedResult<PublicUser>> {
  const response = await apiRequest<PublicUser[]>({ method: 'GET', url: API_ENDPOINTS.users.adminList, params });
  return requireMeta(response.data, response.meta);
}
export async function updateAdminUserRole(userId: string, payload: UpdateAdminUserRole): Promise<PublicUser> {
  const response = await apiRequest<PublicUser>({ method: 'PATCH', url: API_ENDPOINTS.users.adminRole(userId), data: payload });
  return response.data;
}
export async function updateAdminUserStatus(userId: string, payload: UpdateAdminUserStatus): Promise<PublicUser> {
  const response = await apiRequest<PublicUser>({ method: 'PATCH', url: API_ENDPOINTS.users.adminStatus(userId), data: payload });
  return response.data;
}
export async function getAdminEvents(params: AdminListParams): Promise<PaginatedResult<AdminEvent>> {
  const response = await apiRequest<AdminEvent[]>({ method: 'GET', url: API_ENDPOINTS.events.adminList, params });
  return requireMeta(response.data, response.meta);
}
export async function getAdminBookings(params: AdminListParams): Promise<PaginatedResult<AdminBooking>> {
  const response = await apiRequest<AdminBooking[]>({ method: 'GET', url: API_ENDPOINTS.bookings.adminList, params });
  return requireMeta(response.data, response.meta);
}
export async function getAdminPayments(params: AdminListParams): Promise<PaginatedResult<AdminPayment>> {
  const response = await apiRequest<AdminPayment[]>({ method: 'GET', url: API_ENDPOINTS.payments.adminList, params });
  return requireMeta(response.data, response.meta);
}
export async function requestAdminRefund(bookingId: string, reason: string): Promise<AdminRefundResult> {
  const response = await apiRequest<AdminRefundResult>({ method: 'POST', url: API_ENDPOINTS.payments.refund(bookingId), data: { reason } });
  return response.data;
}
