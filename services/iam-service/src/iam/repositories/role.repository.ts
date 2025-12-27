/* services/iam-service/src/iam/repositories/role.repository.ts */

import { Injectable } from '@nestjs/common';
import type { Prisma, Role } from '../../generated/prisma/index.js';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class RoleRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: Prisma.RoleCreateInput): Promise<Role> {
    return await this.db.role.create({ data: input });
  }

  async findById(id: string): Promise<Role | null> {
    return await this.db.role.findUnique({ where: { id } });
  }

  async list(): Promise<Role[]> {
    return await this.db.role.findMany({ orderBy: { name: 'asc' } });
  }
}
