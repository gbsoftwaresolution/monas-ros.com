/* services/tenant-service/src/tenancy/repositories/tenant.repository.ts */

import { Injectable } from '@nestjs/common';
import type { Prisma, Tenant } from '../../generated/prisma/index.js';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class TenantRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: Prisma.TenantCreateInput): Promise<Tenant> {
    return await this.db.tenant.create({ data: input });
  }

  async findById(id: string): Promise<Tenant | null> {
    return await this.db.tenant.findUnique({ where: { id } });
  }

  async list(input: { skip: number; take: number; tenantId?: string }): Promise<Tenant[]> {
    return await this.db.tenant.findMany({
      ...(input.tenantId ? { where: { id: input.tenantId } } : {}),
      skip: input.skip,
      take: input.take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(input: { tenantId?: string }): Promise<number> {
    return await this.db.tenant.count({ ...(input.tenantId ? { where: { id: input.tenantId } } : {}) });
  }
}
