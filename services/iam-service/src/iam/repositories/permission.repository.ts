/* services/iam-service/src/iam/repositories/permission.repository.ts */

import { Injectable } from '@nestjs/common';
import type { Permission } from '../../generated/prisma/index.js';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class PermissionRepository {
  constructor(private readonly db: DatabaseService) {}

  async list(): Promise<Permission[]> {
    return await this.db.permission.findMany({ orderBy: { key: 'asc' } });
  }

  async findByKeys(keys: string[]): Promise<Permission[]> {
    return await this.db.permission.findMany({
      where: { key: { in: keys } },
      orderBy: { key: 'asc' },
    });
  }
}
