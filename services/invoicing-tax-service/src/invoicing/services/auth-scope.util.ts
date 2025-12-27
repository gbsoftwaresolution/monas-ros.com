import { BadRequestException, UnauthorizedException } from '@nestjs/common';

import type { RequestWithContext } from '../../common/request-context.js';

export type ActorScope = {
  userId: string;
  tenantId: string;
  outletId: string;
  permissions: string[];
};

export function requireActorScope(req: RequestWithContext): ActorScope {
  const auth = req.context?.auth;
  if (!auth?.userId) throw new UnauthorizedException('Missing auth context');
  if (!auth.tenantId) throw new UnauthorizedException('Missing tenant scope');

  const outletIds = auth.outletIds ?? [];
  if (outletIds.length !== 1) {
    throw new BadRequestException(
      'Ambiguous outlet scope (expected exactly one outletId in token)',
    );
  }

  return {
    userId: auth.userId,
    tenantId: auth.tenantId,
    outletId: outletIds[0]!,
    permissions: auth.permissions ?? [],
  };
}
