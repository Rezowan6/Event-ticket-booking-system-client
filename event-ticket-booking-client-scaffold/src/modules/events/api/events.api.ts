import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type { PaginatedResult } from '@/shared/types/api.types';
import type { EventDetail, EventListParams, EventSummary, TicketType } from '@/shared/types/domain.types';
import { toEventApiParams } from '../utils/event-search-params';

export async function getPublicEvents(params: EventListParams): Promise<PaginatedResult<EventSummary>> {
  const response = await apiRequest<EventSummary[]>({
    method: 'GET',
    url: API_ENDPOINTS.events.list,
    params: toEventApiParams(params),
  });
  if (!response.meta) throw new Error('The events API returned an invalid pagination response.');
  return { data: response.data, meta: response.meta };
}

export async function getPublicEvent(eventId: string): Promise<EventDetail> {
  const response = await apiRequest<EventDetail>({
    method: 'GET',
    url: API_ENDPOINTS.events.detail(eventId),
  });
  return response.data;
}

export async function getPublicTicketTypes(eventId: string): Promise<TicketType[]> {
  const response = await apiRequest<TicketType[]>({
    method: 'GET',
    url: API_ENDPOINTS.ticketTypes.publicByEvent(eventId),
  });
  return response.data;
}
