import { normalizeApiError } from '@/services/api/api-error';

export function getOrganizerEventErrorMessage(error: unknown): string {
  const apiError = normalizeApiError(error);
  if (apiError.status === 403) {
    return apiError.message || 'You do not have permission to manage this event.';
  }
  if (apiError.status === 404) {
    return apiError.message || 'This event was not found or is no longer available.';
  }
  if (apiError.status === 409) {
    return apiError.message || 'The event has changed or this action conflicts with its current state. Refresh and try again.';
  }
  return apiError.message;
}
