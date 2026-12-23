import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBookingCheckout } from '@/modules/booking/api/booking.api';
import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';

vi.mock('@/services/api/api-client', () => ({
  apiRequest: vi.fn(),
}));

const mockedApiRequest = vi.mocked(apiRequest);

describe('booking checkout API', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
    mockedApiRequest.mockResolvedValue({
      success: true,
      message: 'Booking created and Stripe Checkout is ready',
      data: {
        bookingId: 'booking-1',
        bookingCode: 'BOOKING-1',
        status: 'PENDING_PAYMENT',
        holdExpiresAt: '2026-12-23T12:30:00.000Z',
        checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_123',
        totalAmount: 150000,
        currency: 'bdt',
        items: [],
        payments: [],
      },
    } as never);
  });

  it('sends only ticket IDs and quantities with the stable idempotency header', async () => {
    const payload = {
      items: [{ ticketTypeId: '6f1b6a3e-5e2d-4b6f-9b2a-1c9d2e3f4a51', quantity: 2 }],
    };

    await createBookingCheckout(payload, 'booking-11111111-2222-4333-8444-555555555555');

    expect(mockedApiRequest).toHaveBeenCalledWith({
      method: 'POST',
      url: API_ENDPOINTS.bookings.checkout,
      data: payload,
      headers: {
        'Idempotency-Key': 'booking-11111111-2222-4333-8444-555555555555',
      },
    });
  });
});
