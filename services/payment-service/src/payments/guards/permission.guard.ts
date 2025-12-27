import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { REQUIRED_PERMISSIONS_KEY } from './permissions.decorator.js';
import type { PaymentPermissionKey } from '../constants/permissions.js';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<PaymentPermissionKey[] | undefined>(
      REQUIRED_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) return true;

    const req = context
      .switchToHttp()
      .getRequest<{ context?: { auth?: { permissions?: string[] } } }>();
    const auth = req.context?.auth;
    const granted = new Set(auth?.permissions ?? []);

    const ok = required.every((p) => granted.has(p));
    if (!ok) throw new ForbiddenException('Missing required permission');
    return true;
  }
}
