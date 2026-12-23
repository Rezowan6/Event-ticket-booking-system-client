'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appToast } from '@/shared/components/feedback/toast';
import { queryKeys } from '@/services/query/query-keys';
import type { CreateTicketTypeRequest, UpdateTicketTypeRequest } from '@/shared/types/domain.types';
import {
  createTicketType,
  deleteTicketType,
  getOrganizerTicketTypes,
  updateTicketType,
} from '../api/ticket-types.api';

function useInvalidateTicketTypeData(eventId: string) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.ticketTypes.byEvent(eventId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.ticketTypes.organizerByEvent(eventId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.organizerEvents.detail(eventId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.organizerEvents.lists() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(eventId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.me() }),
    ]);
  };
}

export function useOrganizerTicketTypes(eventId: string) {
  return useQuery({
    queryKey: queryKeys.ticketTypes.organizerByEvent(eventId),
    queryFn: () => getOrganizerTicketTypes(eventId),
    enabled: Boolean(eventId),
  });
}

export function useCreateTicketType(eventId: string) {
  const invalidate = useInvalidateTicketTypeData(eventId);
  return useMutation({
    mutationFn: (payload: CreateTicketTypeRequest) => createTicketType(eventId, payload),
    onSuccess: async () => {
      await invalidate();
      appToast.success('Ticket type created successfully.');
    },
    onError: appToast.error,
  });
}

export function useUpdateTicketType(eventId: string) {
  const invalidate = useInvalidateTicketTypeData(eventId);
  return useMutation({
    mutationFn: ({ ticketTypeId, payload }: { ticketTypeId: string; payload: UpdateTicketTypeRequest }) =>
      updateTicketType(ticketTypeId, payload),
    onSuccess: async () => {
      await invalidate();
      appToast.success('Ticket type updated successfully.');
    },
    onError: appToast.error,
  });
}

export function useDeleteTicketType(eventId: string) {
  const invalidate = useInvalidateTicketTypeData(eventId);
  return useMutation({
    mutationFn: (ticketTypeId: string) => deleteTicketType(ticketTypeId),
    onSuccess: async (result) => {
      await invalidate();
      appToast.success(
        result.deactivated
          ? 'Ticket type deactivated because it has booking or inventory history.'
          : 'Ticket type deleted successfully.',
      );
    },
    onError: appToast.error,
  });
}
