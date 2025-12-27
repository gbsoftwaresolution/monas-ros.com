/* services/kitchen-service/src/auth/internal.decorator.ts */

import { SetMetadata } from '@nestjs/common';

export const IS_INTERNAL_ALLOWED_KEY = 'isInternalAllowed';

/**
 * Allows requests authenticated via `x-internal-token` when no bearer token is provided.
 * Intended for strictly internal endpoints only.
 */
export const InternalAllowed = (): MethodDecorator & ClassDecorator =>
  SetMetadata(IS_INTERNAL_ALLOWED_KEY, true);
