import { normalizeApiError } from '@/services/api/api-error';

export function getTicketTypeErrorMessage(error: unknown): string {
  const apiError = normalizeApiError(error);
  if (apiError.status === 403) return apiError.message || 'You do not have permission to manage ticket types for this event.';
  if (apiError.status === 404) return apiError.message || 'The event or ticket type could not be found.';
  if (apiError.status === 409) {
    return apiError.message || 'Ticket inventory or event state changed. Refresh the ticket list and try again.';
  }
  if (apiError.status === 422) return apiError.message || 'The ticket type does not satisfy the event rules.';
  return apiError.message;
}
