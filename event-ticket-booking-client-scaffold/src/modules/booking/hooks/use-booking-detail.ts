'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/services/query/query-keys';
import { getMyBooking } from '../api/booking.api';

const FINAL_STATUSES = new Set(['CONFIRMED', 'EXPIRED', 'CANCELLED', 'COMPLETED', 'REFUNDED']);

export function useBookingDetail(bookingId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.bookings.detail(bookingId),

    queryFn: () => getMyBooking(bookingId),

    enabled: Boolean(bookingId) && enabled,

    staleTime: 0,

    refetchInterval: (query) => {
      const status = query.state.data?.status;

      return status && FINAL_STATUSES.has(status) ? false : 3000;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,
  });
}
