/* services/audit-service/src/auth/auth.guard.ts */

import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { isTracingEnabled, withSpan } from '@monas-ros/observability';

import { IS_PUBLIC_KEY } from './public.decorator.js';
import { IS_INTERNAL_ALLOWED_KEY } from './internal.decorator.js';
import { verifyJwt } from './jwt.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const isInternalAllowed = this.reflector.getAllAndOverride<boolean>(IS_INTERNAL_ALLOWED_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const req = context
      .switchToHttp()
      .getRequest<{ headers?: Record<string, unknown>; context?: { auth?: unknown } }>();
    const authHeader = req.headers?.authorization;

    // For explicitly internal endpoints, allow `x-internal-token` auth when no bearer token is present.
    if (typeof authHeader !== 'string' || !authHeader.toLowerCase().startsWith('bearer ')) {
      if (isInternalAllowed) {
        const configured = process.env.AUDIT_INTERNAL_TOKEN;
        const internalToken = req.headers?.['x-internal-token'];

        if (
          typeof configured === 'string' &&
          configured.length > 0 &&
          internalToken === configured
        ) {
          req.context = req.context ?? {};
          req.context.auth = { userId: 'internal', permissions: ['audit:write'] };
          return true;
        }
      }

      throw new UnauthorizedException('Missing bearer token');
    }

    const token = authHeader.slice('bearer '.length).trim();
    if (!token) throw new UnauthorizedException('Missing bearer token');

    const run = async (): Promise<boolean> => {
      const { payload } = await verifyJwt(token);
      const userId = typeof payload.sub === 'string' ? payload.sub : undefined;
      if (!userId) throw new UnauthorizedException('Invalid token');

      const tenantId = typeof payload.tenantId === 'string' ? payload.tenantId : undefined;
      const outletIds = Array.isArray(payload.outletIds)
        ? payload.outletIds.filter((v) => typeof v === 'string')
        : undefined;
      const permissions = Array.isArray(payload.permissions)
        ? payload.permissions.filter((v) => typeof v === 'string')
        : undefined;

      req.context = req.context ?? {};
      req.context.auth = { userId, tenantId, outletIds, ...(permissions ? { permissions } : {}) };
      return true;
    };

    if (isTracingEnabled()) {
      return await withSpan('auth', 'auth.verify_jwt', async (span) => {
        const ok = await run();
        const auth = req.context?.auth as
          | { userId?: string; tenantId?: string; outletIds?: string[] }
          | undefined;
        if (auth?.userId) span.setAttribute('auth.userId', auth.userId);
        if (auth?.tenantId) span.setAttribute('auth.tenantId', auth.tenantId);
        if (auth?.outletIds?.length) span.setAttribute('auth.outletCount', auth.outletIds.length);
        return ok;
      });
    }

    return await run();
  }
}
