/* services/iam-service/src/iam/services/iam-authorization.service.ts */

import { Injectable } from '@nestjs/common';

import type { PermissionKey } from '../constants/permissions.js';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class IamAuthorizationService {
  constructor(private readonly db: DatabaseService) {}

  async hasPermissions(input: {
    userId: string;
    tenantId?: string;
    outletIds?: string[];
    required: PermissionKey[];
  }): Promise<boolean> {
    const scopes = [...(input.tenantId ? [input.tenantId] : []), ...(input.outletIds ?? [])];
    if (!scopes.length) return false;

    const rolePermissions = await this.db.rolePermission.findMany({
      where: {
        role: {
          users: {
            some: {
              userId: input.userId,
              scopeId: { in: scopes },
            },
          },
        },
      },
      select: { permission: { select: { key: true } } },
    });

    const effective = new Set(rolePermissions.map((rp) => rp.permission.key as PermissionKey));
    return input.required.every((p) => effective.has(p));
  }
}
