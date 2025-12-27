/* services/audit-service/src/audit/guards/internal.guard.ts */

import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';

import type { RequestWithContext } from '../../common/request-context.js';

/**
 * Allows either:
 * - internal token header (x-internal-token == AUDIT_INTERNAL_TOKEN)
 * - bearer JWT with `audit:write` permission
 */
@Injectable()
export class InternalGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<RequestWithContext & { headers?: Record<string, unknown> }>();

    const internalToken = req.headers?.['x-internal-token'];
    const configured = process.env.AUDIT_INTERNAL_TOKEN;

    if (typeof configured === 'string' && configured.length > 0) {
      if (internalToken === configured) return true;
    }

    const auth = req.context?.auth;
    const granted = new Set(auth?.permissions ?? []);
    if (auth?.userId && granted.has('audit:write')) return true;

    throw new ForbiddenException('Forbidden');
  }
}
