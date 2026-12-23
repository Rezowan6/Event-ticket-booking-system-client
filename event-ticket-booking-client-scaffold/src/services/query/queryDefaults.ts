import type { DefaultOptions } from '@tanstack/react-query';

export const queryDefaults: DefaultOptions = {
  queries: {
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    retry: 1,
    refetchOnWindowFocus: true,
  },
  mutations: {
    // Booking and payment mutations must never be blindly replayed.
    retry: 0,
  },
};
