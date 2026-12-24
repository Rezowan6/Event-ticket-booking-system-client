import { describe, expect, it } from 'vitest';
import { createBookingSchema } from '@/modules/booking/schemas/checkout.schema';

const first = '6f1b6a3e-5e2d-4b6f-9b2a-1c9d2e3f4a51';
const second = '6f1b6a3e-5e2d-4b6f-9b2a-1c9d2e3f4a52';

describe('checkout request security boundaries', () => {
  it('rejects duplicate ticket type IDs instead of silently double-counting them', () => {
    const result = createBookingSchema.safeParse({
      items: [{ ticketTypeId: first, quantity: 1 }, { ticketTypeId: first, quantity: 1 }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects client-supplied price or total fields', () => {
    const result = createBookingSchema.safeParse({
      items: [{ ticketTypeId: first, quantity: 1, unitPrice: 1 }],
      totalAmount: 1,
    });
    expect(result.success).toBe(false);
  });

  it('rejects a total quantity above the server checkout cap', () => {
    const result = createBookingSchema.safeParse({
      items: [{ ticketTypeId: first, quantity: 6 }, { ticketTypeId: second, quantity: 5 }],
    });
    expect(result.success).toBe(false);
  });
});
