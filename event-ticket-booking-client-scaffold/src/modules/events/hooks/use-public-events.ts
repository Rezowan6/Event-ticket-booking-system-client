'use client';

import { useQuery } from '@tanstack/react-query';
import { getPublicEvents, getPublicEvent, getPublicTicketTypes } from '../api/events.api';
import { queryKeys } from '@/services/query/query-keys';
import type { EventListParams } from '@/shared/types/domain.types';

export function usePublicEvents(params: EventListParams) {
  return useQuery({
    queryKey: queryKeys.events.list(params),
    queryFn: () => getPublicEvents(params),
  });
}

export function usePublicEvent(eventId: string) {
  return useQuery({
    queryKey: queryKeys.events.detail(eventId),
    queryFn: () => getPublicEvent(eventId),
    enabled: Boolean(eventId),
  });
}

export function usePublicTicketTypes(eventId: string) {
  return useQuery({
    queryKey: queryKeys.ticketTypes.byEvent(eventId),
    queryFn: () => getPublicTicketTypes(eventId),
    enabled: Boolean(eventId),
  });
}
