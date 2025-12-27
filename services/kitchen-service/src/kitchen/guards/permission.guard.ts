import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import type { RequestWithContext } from '../../common/request-context.js';

import { REQUIRED_PERMISSIONS_KEY } from './permissions.decorator.js';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!required?.length) return true;

    const req = context.switchToHttp().getRequest<RequestWithContext>();
    const granted = new Set(req.context?.auth?.permissions ?? []);

    const ok = required.every((p) => granted.has(p));
    if (!ok) throw new ForbiddenException('Forbidden');

    return true;
  }
}
