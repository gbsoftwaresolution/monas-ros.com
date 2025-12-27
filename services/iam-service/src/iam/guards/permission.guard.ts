/* services/iam-service/src/iam/guards/permission.guard.ts */

import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import type { PermissionKey } from '../constants/permissions.js';
import { IamAuthorizationService } from '../services/iam-authorization.service.js';

import { REQUIRED_PERMISSIONS_KEY } from './permissions.decorator.js';

type RequestWithAuthContext = {
  context?: {
    auth?: {
      userId: string;
      tenantId?: string;
      outletIds?: string[];
    };
  };
};

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authz: IamAuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<PermissionKey[] | undefined>(
      REQUIRED_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required?.length) return true;

    const req = context.switchToHttp().getRequest<RequestWithAuthContext>();
    const auth = req.context?.auth;
    if (!auth?.userId) throw new ForbiddenException('Forbidden');

    const ok = await this.authz.hasPermissions({
      userId: auth.userId,
      ...(auth.tenantId ? { tenantId: auth.tenantId } : {}),
      ...(auth.outletIds ? { outletIds: auth.outletIds } : {}),
      required,
    });

    if (!ok) throw new ForbiddenException('Forbidden');
    return true;
  }
}
