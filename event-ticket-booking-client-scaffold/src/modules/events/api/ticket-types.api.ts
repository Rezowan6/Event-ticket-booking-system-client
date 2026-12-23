import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type {
  CreateTicketTypeRequest,
  TicketType,
  UpdateTicketTypeRequest,
} from '@/shared/types/domain.types';

export interface DeleteTicketTypeResult {
  deleted: boolean;
  deactivated: boolean;
  ticketType?: TicketType;
}

export async function getOrganizerTicketTypes(eventId: string): Promise<TicketType[]> {
  const response = await apiRequest<TicketType[]>({
    method: 'GET',
    url: API_ENDPOINTS.organizer.ticketTypes(eventId),
  });
  return response.data;
}

export async function createTicketType(
  eventId: string,
  payload: CreateTicketTypeRequest,
): Promise<TicketType> {
  const response = await apiRequest<TicketType>({
    method: 'POST',
    url: API_ENDPOINTS.ticketTypes.create(eventId),
    data: payload,
  });
  return response.data;
}

export async function updateTicketType(
  ticketTypeId: string,
  payload: UpdateTicketTypeRequest,
): Promise<TicketType> {
  const response = await apiRequest<TicketType>({
    method: 'PATCH',
    url: API_ENDPOINTS.ticketTypes.update(ticketTypeId),
    data: payload,
  });
  return response.data;
}

export async function deleteTicketType(ticketTypeId: string): Promise<DeleteTicketTypeResult> {
  const response = await apiRequest<DeleteTicketTypeResult>({
    method: 'DELETE',
    url: API_ENDPOINTS.ticketTypes.delete(ticketTypeId),
  });
  return response.data;
}
