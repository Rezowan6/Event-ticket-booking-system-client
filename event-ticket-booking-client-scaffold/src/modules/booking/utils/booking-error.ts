import { normalizeApiError } from '@/services/api/api-error';

export function getBookingCheckoutErrorMessage(error: unknown): string {
  const apiError = normalizeApiError(error);
  if (apiError.status === 409) {
    return apiError.message || 'Ticket availability changed. Refresh the ticket list and try again.';
  }
  if (apiError.status === 422 || apiError.status === 400) {
    return apiError.message || 'The selected ticket quantities are not valid.';
  }
  if (apiError.status === 429) {
    return 'Too many checkout attempts. Please wait a moment before trying again.';
  }
  return apiError.message;
}

export function isBookingAvailabilityConflict(error: unknown): boolean {
  return normalizeApiError(error).status === 409;
}

/**
 * Start a fresh key only when the server confirms this attempt did not leave
 * an active/ambiguous Checkout session behind. Ambiguous Stripe/network states
 * must keep the same key for safe replay.
 */
export function shouldCreateNewCheckoutAttempt(error: unknown): boolean {
  const apiError = normalizeApiError(error);
  if (apiError.code === 'IDEMPOTENCY_CONFLICT') return true;

  if (apiError.status === 409) {
    return !/unknown|reconcil|in progress|payment review|retry with the same idempotency-key|already complete or expired/i.test(
      apiError.message,
    );
  }

  return apiError.status === 503 && /reservation was released/i.test(apiError.message);
}
