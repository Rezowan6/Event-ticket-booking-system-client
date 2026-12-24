'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { queryKeys } from '@/services/query/query-keys';
import { appToast } from '@/shared/components/feedback/toast';
import { profileApi } from '../api/profile.api';

export function useMyProfile() {
  return useQuery({ queryKey: queryKeys.users.me(), queryFn: async () => (await profileApi.getMe()).data, meta: { scope: 'private' } });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string }) => (await profileApi.updateMe(payload)).data,
    onSuccess: async (user) => {
      useAuthStore.getState().setUser(user);
      queryClient.setQueryData(queryKeys.users.me(), user);
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      appToast.success('Profile updated successfully.');
    },
    onError: appToast.error,
  });
}
