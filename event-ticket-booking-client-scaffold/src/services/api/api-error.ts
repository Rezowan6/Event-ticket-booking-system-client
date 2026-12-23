import axios from 'axios';
import type { ApiErrorResponse, ApiFieldError } from '@/shared/types/api.types';

export class ApiError extends Error {
  readonly status: number | undefined;
  readonly code: string | undefined;
  readonly requestId: string | undefined;
  readonly fieldErrors: ApiFieldError[];

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      requestId?: string;
      fieldErrors?: ApiFieldError[];
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';

    this.status = options.status;
    this.code = options.code;
    this.requestId = options.requestId;
    this.fieldErrors = options.fieldErrors ?? [];
  }
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return candidate.success === false && typeof candidate.message === 'string';
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const body: unknown = error.response?.data;

    if (isApiErrorResponse(body)) {
      return new ApiError(body.message, {
        status,
        code: body.code,
        requestId: body.requestId,
        fieldErrors: body.errors,
      });
    }

    if (error.code === 'ECONNABORTED') {
      return new ApiError('The request timed out. Please try again.', {
        status,
      });
    }

    if (!error.response) {
      return new ApiError('Unable to connect to the server. Check your connection and try again.');
    }

    return new ApiError(error.message || 'An unexpected API error occurred.', { status });
  }

  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  return new ApiError('An unexpected error occurred.');
}

export function getApiErrorMessage(error: unknown): string {
  return normalizeApiError(error).message;
}

export function getApiFieldErrors(error: unknown): ApiFieldError[] {
  return normalizeApiError(error).fieldErrors;
}
