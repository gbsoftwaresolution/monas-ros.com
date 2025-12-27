/* services/tenant-service/src/tenancy/repositories/outlet.repository.ts */

import { Injectable } from '@nestjs/common';
import type { Outlet, Prisma } from '../../generated/prisma/index.js';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class OutletRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: Prisma.OutletCreateInput): Promise<Outlet> {
    return await this.db.outlet.create({ data: input });
  }

  async findById(id: string): Promise<Outlet | null> {
    return await this.db.outlet.findUnique({ where: { id } });
  }

  async listByTenant(input: { tenantId: string; skip: number; take: number }): Promise<Outlet[]> {
    return await this.db.outlet.findMany({
      where: { tenantId: input.tenantId },
      skip: input.skip,
      take: input.take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async countByTenant(tenantId: string): Promise<number> {
    return await this.db.outlet.count({ where: { tenantId } });
  }

  async updateSettings(id: string, data: Prisma.OutletUpdateInput): Promise<Outlet> {
    return await this.db.outlet.update({ where: { id }, data });
  }
}
