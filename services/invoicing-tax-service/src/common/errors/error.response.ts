/* services/invoicing-tax-service/src/common/errors/error.response.ts */

import type { ApiErrorCode, ApiErrorResponse } from './error.types.js';

export function apiError(
  code: ApiErrorCode,
  message: string,
  details?: unknown,
  correlationId?: string,
): ApiErrorResponse {
  return {
    ...(correlationId ? { correlationId } : {}),
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
}
