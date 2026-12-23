'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/services/query/query-keys';
import type { CreateBookingRequest } from '@/shared/types/domain.types';
import { createBookingCheckout } from '../api/booking.api';

interface CheckoutMutationInput {
  payload: CreateBookingRequest;
  idempotencyKey: string;
  eventId: string;
}

export function useBookingCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ payload, idempotencyKey }: CheckoutMutationInput) =>
      createBookingCheckout(payload, idempotencyKey),
    retry: false,
    onSuccess: async (result, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.detail(result.bookingId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.mineLists() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.ticketTypes.byEvent(variables.eventId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(variables.eventId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.me() }),
      ]);
    },
  });
}
