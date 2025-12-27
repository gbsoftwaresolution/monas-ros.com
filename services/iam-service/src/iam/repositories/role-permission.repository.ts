/* services/iam-service/src/iam/repositories/role-permission.repository.ts */

import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class RolePermissionRepository {
  constructor(private readonly db: DatabaseService) {}

  async assignMany(roleId: string, permissionIds: string[]): Promise<void> {
    if (!permissionIds.length) return;
    await this.db.rolePermission.createMany({
      data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
      skipDuplicates: true,
    });
  }
}
