/* services/iam-service/src/iam/repositories/assignment.repository.ts */

import { Injectable } from '@nestjs/common';
import type { PermissionKey } from '../constants/permissions.js';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class AssignmentRepository {
  constructor(private readonly db: DatabaseService) {}

  async assignRoleToUser(input: {
    userId: string;
    roleId: string;
    scopeId: string;
  }): Promise<void> {
    await this.db.userRole.create({
      data: {
        userId: input.userId,
        roleId: input.roleId,
        scopeId: input.scopeId,
      },
    });
  }

  async assignPermissionToRole(input: { roleId: string; permissionId: string }): Promise<void> {
    await this.db.rolePermission.create({
      data: {
        roleId: input.roleId,
        permissionId: input.permissionId,
      },
    });
  }

  async listUserPermissionKeys(userId: string, scopeId?: string): Promise<PermissionKey[]> {
    const rows = await this.db.rolePermission.findMany({
      where: {
        role: {
          users: {
            some: {
              userId,
              ...(scopeId ? { scopeId } : {}),
            },
          },
        },
      },
      select: {
        permission: {
          select: { key: true },
        },
      },
    });

    return rows.map((row) => row.permission.key as PermissionKey);
  }
}
