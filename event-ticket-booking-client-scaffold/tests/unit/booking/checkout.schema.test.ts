import { describe, expect, it, vi } from 'vitest';
import { createBookingSchema } from '@/modules/booking/schemas/checkout.schema';
import {
  buildCheckoutSelection,
  createCheckoutIdempotencyKey,
  getSafeStripeCheckoutUrl,
} from '@/modules/booking/utils/checkout.utils';
import type { TicketType } from '@/shared/types/domain.types';
import { ApiError } from '@/services/api/api-error';
import { shouldCreateNewCheckoutAttempt } from '@/modules/booking/utils/booking-error';

const tickets: TicketType[] = [
  {
    id: '6f1b6a3e-5e2d-4b6f-9b2a-1c9d2e3f4a51',
    eventId: 'event-1',
    name: 'General',
    description: null,
    priceAmount: 150000,
    currency: 'bdt',
    totalQuantity: 20,
    availableQuantity: 5,
    reservedQuantity: 2,
    soldQuantity: 13,
    salesStartAt: null,
    salesEndAt: null,
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: '7f1b6a3e-5e2d-4b6f-9b2a-1c9d2e3f4a52',
    eventId: 'event-1',
    name: 'VIP',
    description: null,
    priceAmount: 300000,
    currency: 'bdt',
    totalQuantity: 10,
    availableQuantity: 3,
    reservedQuantity: 1,
    soldQuantity: 6,
    salesStartAt: null,
    salesEndAt: null,
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

describe('booking checkout schema', () => {
  it('accepts ticket IDs and quantities only', () => {
    expect(createBookingSchema.safeParse({
      items: [{ ticketTypeId: tickets[0]!.id, quantity: 2 }],
    }).success).toBe(true);
  });

  it('rejects duplicate ticket types and more than ten total tickets', () => {
    expect(createBookingSchema.safeParse({
      items: [
        { ticketTypeId: tickets[0]!.id, quantity: 1 },
        { ticketTypeId: tickets[0]!.id, quantity: 1 },
      ],
    }).success).toBe(false);
    expect(createBookingSchema.safeParse({
      items: [{ ticketTypeId: tickets[0]!.id, quantity: 11 }],
    }).success).toBe(false);
  });

  it('rejects client-supplied price and amount fields', () => {
    expect(createBookingSchema.safeParse({
      items: [{ ticketTypeId: tickets[0]!.id, quantity: 1, price: 100 }],
    }).success).toBe(false);
  });
});

describe('checkout selection utilities', () => {
  it('calculates totals from server-provided ticket prices and clamps to availability', () => {
    const result = buildCheckoutSelection(tickets, { [tickets[0]!.id]: 8, [tickets[1]!.id]: 2 });
    expect(result.items).toEqual([
      { ticketTypeId: tickets[0]!.id, quantity: 5 },
      { ticketTypeId: tickets[1]!.id, quantity: 2 },
    ]);
    expect(result.totalQuantity).toBe(7);
    expect(result.totalAmount).toBe(1_350_000);
    expect(result.currency).toBe('bdt');
  });

  it('rejects a selection with mixed currencies', () => {
    const result = buildCheckoutSelection(
      [{ ...tickets[1]!, currency: 'usd' }, tickets[0]!],
      { [tickets[0]!.id]: 1, [tickets[1]!.id]: 1 },
    );
    expect(result.hasCurrencyMismatch).toBe(true);
  });

  it('creates a stable-format idempotency key for an attempt', () => {
    vi.stubGlobal('crypto', { randomUUID: () => '11111111-2222-4333-8444-555555555555' });
    expect(createCheckoutIdempotencyKey()).toBe('booking-11111111-2222-4333-8444-555555555555');
    vi.unstubAllGlobals();
  });

  it('only accepts Stripe hosted HTTPS Checkout URLs', () => {
    expect(getSafeStripeCheckoutUrl('https://checkout.stripe.com/c/pay/cs_test_123'))
      .toBe('https://checkout.stripe.com/c/pay/cs_test_123');
    expect(() => getSafeStripeCheckoutUrl('https://evil.example/checkout')).toThrow();
    expect(() => getSafeStripeCheckoutUrl('http://checkout.stripe.com/')).toThrow();
  });
});

describe('checkout idempotency recovery policy', () => {
  it('creates a new key after a definitive reservation release', () => {
    expect(shouldCreateNewCheckoutAttempt(
      new ApiError('Stripe Checkout could not be started. The ticket reservation was released', { status: 503 }),
    )).toBe(true);
  });

  it('preserves the same key for an ambiguous checkout reconciliation state', () => {
    expect(shouldCreateNewCheckoutAttempt(
      new ApiError('Stripe Checkout Session is already complete or expired; booking status is being reconciled', { status: 409 }),
    )).toBe(false);
  });

  it('preserves the same key when Stripe checkout creation has an unknown outcome', () => {
    expect(shouldCreateNewCheckoutAttempt(
      new ApiError('Checkout creation outcome is still unknown. A new Stripe Session will not be created; payment review is required after the original hold expires', { status: 409 }),
    )).toBe(false);
  });

  it('creates a new key for a confirmed inventory conflict', () => {
    expect(shouldCreateNewCheckoutAttempt(
      new ApiError('Not enough tickets are available', { status: 409, code: 'INSUFFICIENT_INVENTORY' }),
    )).toBe(true);
  });
});
