/* services/tenant-service/src/tenancy/repositories/brand.repository.ts */

import { Injectable } from '@nestjs/common';
import type { Brand, Prisma } from '../../generated/prisma/index.js';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class BrandRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: Prisma.BrandCreateInput): Promise<Brand> {
    return await this.db.brand.create({ data: input });
  }

  async listByTenant(input: { tenantId: string; skip: number; take: number }): Promise<Brand[]> {
    return await this.db.brand.findMany({
      where: { tenantId: input.tenantId },
      skip: input.skip,
      take: input.take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async countByTenant(tenantId: string): Promise<number> {
    return await this.db.brand.count({ where: { tenantId } });
  }

  async findById(id: string): Promise<Brand | null> {
    return await this.db.brand.findUnique({ where: { id } });
  }
}
