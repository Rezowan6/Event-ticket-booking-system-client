import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';

export interface CheckedInTicket {
  id: string;
  status: 'USED';
  checkedInAt: string;
  event: { id: string; title: string; startsAt: string; endsAt: string };
  owner: { id: string; name: string; email: string };
  bookingItem: { ticketNameSnapshot: string; booking: { bookingCode: string } };
}

export async function checkInEventTicket(eventId: string, ticketCode: string): Promise<CheckedInTicket> {
  const response = await apiRequest<CheckedInTicket>({
    method: 'POST',
    url: API_ENDPOINTS.tickets.checkIn(eventId),
    data: { ticketCode },
  });
  return response.data;
}
