import type { CreateBookingRequest, TicketType } from '@/shared/types/domain.types';
import { MAX_TICKETS_PER_BOOKING } from '../schemas/checkout.schema';

export interface CheckoutSelection {
  items: CreateBookingRequest['items'];
  totalQuantity: number;
  totalAmount: number;
  currency: string | null;
  hasCurrencyMismatch: boolean;
  isAmountValid: boolean;
}

export function buildCheckoutSelection(
  tickets: TicketType[],
  quantities: Record<string, number>,
): CheckoutSelection {
  const items = tickets
    .filter((ticket) => (quantities[ticket.id] ?? 0) > 0)
    .map((ticket) => ({
      ticketTypeId: ticket.id,
      quantity: Math.min(
        Math.max(0, Math.floor(quantities[ticket.id] ?? 0)),
        ticket.availableQuantity,
      ),
    }))
    .filter((item) => item.quantity > 0)
    .sort((left, right) => left.ticketTypeId.localeCompare(right.ticketTypeId));

  const selectedTickets = items.map((item) => ({
    item,
    ticket: tickets.find((ticket) => ticket.id === item.ticketTypeId)!,
  }));
  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);
  const currencies = new Set(selectedTickets.map(({ ticket }) => ticket.currency.toLowerCase()));
  const currency = selectedTickets[0]?.ticket.currency ?? null;
  const totalAmount = selectedTickets.reduce(
    (total, { item, ticket }) => total + ticket.priceAmount * item.quantity,
    0,
  );

  return {
    items,
    totalQuantity,
    totalAmount,
    currency,
    hasCurrencyMismatch: currencies.size > 1,
    isAmountValid:
      Number.isSafeInteger(totalAmount) &&
      totalAmount >= 0 &&
      totalAmount <= 2_147_483_647 &&
      totalQuantity <= MAX_TICKETS_PER_BOOKING,
  };
}

export function createCheckoutIdempotencyKey(): string {
  if (!globalThis.crypto?.randomUUID) {
    throw new Error('Secure checkout is unavailable in this browser. Use a modern HTTPS browser.');
  }
  return `booking-${globalThis.crypto.randomUUID()}`;
}

export function getSafeStripeCheckoutUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('The server returned an invalid Stripe Checkout URL.');
  }

  if (
    url.protocol !== 'https:' ||
    url.hostname !== 'checkout.stripe.com' ||
    url.port !== '' ||
    url.username !== '' ||
    url.password !== ''
  ) {
    throw new Error('The server returned an unexpected Checkout destination.');
  }

  return url.toString();
}
