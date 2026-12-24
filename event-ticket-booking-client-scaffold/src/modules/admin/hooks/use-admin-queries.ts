'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appToast } from '@/shared/components/feedback/toast';
import { queryKeys } from '@/services/query/query-keys';
import type { AdminListParams, UpdateAdminUserRole, UpdateAdminUserStatus } from '../types/admin.types';
import { getAdminBookings, getAdminDashboard, getAdminEvents, getAdminPayments, getAdminUsers, requestAdminRefund, updateAdminUserRole, updateAdminUserStatus } from '../api/admin.api';

export function useAdminDashboard() {
  return useQuery({ queryKey: queryKeys.dashboard.me(), queryFn: getAdminDashboard });
}
export function useAdminUsers(params: AdminListParams) {
  return useQuery({ queryKey: queryKeys.users.adminList(params), queryFn: () => getAdminUsers(params) });
}
export function useAdminEvents(params: AdminListParams) {
  return useQuery({ queryKey: queryKeys.adminEvents.list(params), queryFn: () => getAdminEvents(params) });
}
export function useAdminBookings(params: AdminListParams) {
  return useQuery({ queryKey: queryKeys.adminBookings.list(params), queryFn: () => getAdminBookings(params) });
}
export function useAdminPayments(params: AdminListParams) {
  return useQuery({ queryKey: queryKeys.payments.adminList(params), queryFn: () => getAdminPayments(params) });
}
function useInvalidateAdminData() {
  const client = useQueryClient();
  return async () => Promise.all([
    client.invalidateQueries({ queryKey: queryKeys.users.all }),
    client.invalidateQueries({ queryKey: queryKeys.dashboard.me() }),
    client.invalidateQueries({ queryKey: queryKeys.payments.all }),
  ]);
}
export function useUpdateAdminUserRole() {
  const invalidate = useInvalidateAdminData();
  return useMutation({
    mutationFn: ({ userId, payload }: { userId: string; payload: UpdateAdminUserRole }) => updateAdminUserRole(userId, payload),
    onSuccess: async () => { await invalidate(); appToast.success('User role updated.'); },
    onError: appToast.error,
  });
}
export function useUpdateAdminUserStatus() {
  const invalidate = useInvalidateAdminData();
  return useMutation({
    mutationFn: ({ userId, payload }: { userId: string; payload: UpdateAdminUserStatus }) => updateAdminUserStatus(userId, payload),
    onSuccess: async () => { await invalidate(); appToast.success('User status updated.'); },
    onError: appToast.error,
  });
}
export function useRequestAdminRefund() {
  const invalidate = useInvalidateAdminData();
  return useMutation({
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason: string }) => requestAdminRefund(bookingId, reason),
    onSuccess: async () => { await invalidate(); appToast.success('Refund request submitted. Final status updates after Stripe confirmation.'); },
    onError: appToast.error,
  });
}
