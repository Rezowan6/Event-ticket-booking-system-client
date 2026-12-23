import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type { CreateBookingRequest, CreateBookingResponse } from '@/shared/types/domain.types';

export async function createBookingCheckout(
  payload: CreateBookingRequest,
  idempotencyKey: string,
): Promise<CreateBookingResponse> {
  const response = await apiRequest<CreateBookingResponse>({
    method: 'POST',
    url: API_ENDPOINTS.bookings.checkout,
    data: payload,
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
  return response.data;
}
