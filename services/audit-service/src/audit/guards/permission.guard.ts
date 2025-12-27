/* services/audit-service/src/audit/guards/permission.guard.ts */

import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import type { AuditPermissionKey } from '../constants/permissions.js';

import { REQUIRED_PERMISSIONS_KEY } from './permissions.decorator.js';

type RequestWithAuthContext = {
  context?: {
    auth?: {
      userId: string;
      tenantId?: string;
      outletIds?: string[];
      permissions?: string[];
    };
  };
};

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<AuditPermissionKey[] | undefined>(
      REQUIRED_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required?.length) return true;

    const req = context.switchToHttp().getRequest<RequestWithAuthContext>();
    const auth = req.context?.auth;
    if (!auth?.userId) throw new ForbiddenException('Forbidden');

    const granted = new Set(auth.permissions ?? []);
    const ok = required.every((p) => granted.has(p));

    if (!ok) throw new ForbiddenException('Forbidden');
    return true;
  }
}
