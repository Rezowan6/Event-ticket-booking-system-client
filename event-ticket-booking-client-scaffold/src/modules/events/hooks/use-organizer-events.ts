'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appToast } from '@/shared/components/feedback/toast';
import { queryKeys } from '@/services/query/query-keys';
import type { CreateEventRequest, OrganizerEventListParams, UpdateEventRequest } from '@/shared/types/domain.types';
import {
  cancelOrganizerEvent,
  createOrganizerEvent,
  deleteOrganizerEvent,
  getOrganizerEvent,
  getOrganizerEvents,
  publishOrganizerEvent,
  updateOrganizerEvent,
} from '../api/organizer-events.api';

function useInvalidateEventData() {
  const queryClient = useQueryClient();
  return async (eventId?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.organizerEvents.lists() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.me() }),
      ...(eventId
        ? [
            queryClient.invalidateQueries({ queryKey: queryKeys.organizerEvents.detail(eventId) }),
            queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(eventId) }),
          ]
        : []),
    ]);
  };
}

export function useOrganizerEvents(params: OrganizerEventListParams) {
  return useQuery({
    queryKey: queryKeys.organizerEvents.list(params),
    queryFn: () => getOrganizerEvents(params),
  });
}

export function useOrganizerEvent(eventId: string) {
  return useQuery({
    queryKey: queryKeys.organizerEvents.detail(eventId),
    queryFn: () => getOrganizerEvent(eventId),
    enabled: Boolean(eventId),
  });
}

export function useCreateOrganizerEvent() {
  const invalidate = useInvalidateEventData();
  return useMutation({
    mutationFn: (payload: CreateEventRequest) => createOrganizerEvent(payload),
    onSuccess: async () => {
      await invalidate();
      appToast.success('Event created successfully.');
    },
    onError: appToast.error,
  });
}

export function useUpdateOrganizerEvent(eventId: string) {
  const invalidate = useInvalidateEventData();
  return useMutation({
    mutationFn: (payload: UpdateEventRequest) => updateOrganizerEvent(eventId, payload),
    onSuccess: async () => {
      await invalidate(eventId);
      appToast.success('Event updated successfully.');
    },
    onError: appToast.error,
  });
}

export function usePublishOrganizerEvent(eventId: string) {
  const invalidate = useInvalidateEventData();
  return useMutation({
    mutationFn: () => publishOrganizerEvent(eventId),
    onSuccess: async () => {
      await invalidate(eventId);
      appToast.success('Event published successfully.');
    },
    onError: appToast.error,
  });
}

export function useCancelOrganizerEvent(eventId: string) {
  const invalidate = useInvalidateEventData();
  return useMutation({
    mutationFn: () => cancelOrganizerEvent(eventId),
    onSuccess: async () => {
      await invalidate(eventId);
      appToast.success('Event cancelled.');
    },
    onError: appToast.error,
  });
}

export function useDeleteOrganizerEvent() {
  const invalidate = useInvalidateEventData();
  return useMutation({
    mutationFn: (eventId: string) => deleteOrganizerEvent(eventId),
    onSuccess: async (_data, eventId) => {
      await invalidate(eventId);
      appToast.success('Event deleted.');
    },
    onError: appToast.error,
  });
}
