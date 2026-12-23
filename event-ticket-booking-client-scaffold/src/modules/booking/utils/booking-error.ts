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
