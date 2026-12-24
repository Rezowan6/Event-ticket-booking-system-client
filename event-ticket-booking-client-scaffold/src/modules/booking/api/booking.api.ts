import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type {
  BookingDetail,
  CheckoutReturnData,
  CreateBookingRequest,
  CreateBookingResponse,
} from '@/shared/types/domain.types';

export async function createBookingCheckout(
  payload: CreateBookingRequest,
  idempotencyKey: string,
): Promise<CreateBookingResponse> {
  const response = await apiRequest<CreateBookingResponse>({
    method: 'POST',
    url: API_ENDPOINTS.bookings.checkout,
    data: payload,
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return response.data;
}

export async function getMyBooking(bookingId: string): Promise<BookingDetail> {
  const response = await apiRequest<BookingDetail>({
    method: 'GET',
    url: API_ENDPOINTS.bookings.detail(bookingId),
  });
  return response.data;
}

/**
 * Verify Stripe Checkout return without requiring login.
 * The backend verifies the real Stripe Session before returning status.
 */
export async function getCheckoutReturn(
  bookingId: string,
  sessionId: string,
): Promise<CheckoutReturnData> {
  const response = await apiRequest<CheckoutReturnData>({
    method: 'GET',
    url: API_ENDPOINTS.payments.checkoutReturn,
    params: {
      bookingId,
      sessionId,
    },
  });

  return response.data;
}
