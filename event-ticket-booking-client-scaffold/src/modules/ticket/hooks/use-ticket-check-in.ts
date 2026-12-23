'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/services/query/query-keys';
import { checkInEventTicket } from '../api/ticket.api';

export function useTicketCheckIn(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ticketCode: string) => checkInEventTicket(eventId, ticketCode),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.tickets.eventList(eventId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.me() }),
      ]);
    },
  });
}
