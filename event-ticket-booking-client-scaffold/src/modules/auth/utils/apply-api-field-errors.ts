import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { getApiFieldErrors } from '@/services/api/api-error';

export function applyApiFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): void {
  const errors = getApiFieldErrors(error);

  errors.forEach(({ field, message }) => {
    if (!field) return;

    setError(field as Path<T>, {
      type: 'server',
      message,
    });
  });
}
