import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type { BookingDetail, CreateBookingRequest, CreateBookingResponse } from '@/shared/types/domain.types';

export async function createBookingCheckout(payload: CreateBookingRequest, idempotencyKey: string): Promise<CreateBookingResponse> {
  const response = await apiRequest<CreateBookingResponse>({
    method: 'POST', url: API_ENDPOINTS.bookings.checkout, data: payload,
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return response.data;
}

export async function getMyBooking(bookingId: string): Promise<BookingDetail> {
  const response = await apiRequest<BookingDetail>({
    method: 'GET', url: API_ENDPOINTS.bookings.detail(bookingId),
  });
  return response.data;
}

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
