/* services/iam-service/src/iam/repositories/user-role.repository.ts */

import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class UserRoleRepository {
  constructor(private readonly db: DatabaseService) {}

  async assign(userId: string, roleId: string, scopeId: string): Promise<void> {
    await this.db.userRole.create({
      data: { userId, roleId, scopeId },
    });
  }
}
