import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type { PaginatedResult } from '@/shared/types/api.types';
import type {
  CreateEventRequest,
  OrganizerEvent,
  OrganizerEventListParams,
  UpdateEventRequest,
} from '@/shared/types/domain.types';

function toQueryParams(params: OrganizerEventListParams): Record<string, string | number> {
  return {
    ...(params.status ? { status: params.status } : {}),
    page: params.page ?? 1,
    pageSize: params.pageSize ?? 12,
  };
}

export async function getOrganizerEvents(params: OrganizerEventListParams): Promise<PaginatedResult<OrganizerEvent>> {
  const response = await apiRequest<OrganizerEvent[]>({
    method: 'GET',
    url: API_ENDPOINTS.organizer.events,
    params: toQueryParams(params),
  });
  if (!response.meta) throw new Error('The organizer events API returned invalid pagination metadata.');
  return { data: response.data, meta: response.meta };
}

export async function getOrganizerEvent(eventId: string): Promise<OrganizerEvent> {
  const response = await apiRequest<OrganizerEvent>({
    method: 'GET',
    url: API_ENDPOINTS.organizer.event(eventId),
  });
  return response.data;
}

export async function createOrganizerEvent(payload: CreateEventRequest): Promise<OrganizerEvent> {
  const response = await apiRequest<OrganizerEvent>({
    method: 'POST',
    url: API_ENDPOINTS.events.create,
    data: payload,
  });
  return response.data;
}

export async function updateOrganizerEvent(eventId: string, payload: UpdateEventRequest): Promise<OrganizerEvent> {
  const response = await apiRequest<OrganizerEvent>({
    method: 'PATCH',
    url: API_ENDPOINTS.events.update(eventId),
    data: payload,
  });
  return response.data;
}

export async function publishOrganizerEvent(eventId: string): Promise<OrganizerEvent> {
  const response = await apiRequest<OrganizerEvent>({
    method: 'POST',
    url: API_ENDPOINTS.events.publish(eventId),
  });
  return response.data;
}

export async function cancelOrganizerEvent(eventId: string): Promise<OrganizerEvent> {
  const response = await apiRequest<OrganizerEvent>({
    method: 'POST',
    url: API_ENDPOINTS.events.cancel(eventId),
  });
  return response.data;
}

export async function deleteOrganizerEvent(eventId: string): Promise<void> {
  await apiRequest<unknown>({
    method: 'DELETE',
    url: API_ENDPOINTS.events.delete(eventId),
  });
}
