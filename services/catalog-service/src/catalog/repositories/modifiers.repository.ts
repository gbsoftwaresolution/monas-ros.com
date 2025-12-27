import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

import type { CatalogDbClient } from './catalog-db-client.js';

@Injectable()
export class ModifiersRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: CatalogDbClient): CatalogDbClient {
    return tx ?? this.db;
  }

  create(
    input: { tenantId: string; outletId: string; modifierGroupId: string },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.modifier.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        modifierGroupId: input.modifierGroupId,
      },
    });
  }

  findPage(input: { tenantId: string; outletId: string; skip: number; take: number }) {
    return this.db.modifier.findMany({
      where: { tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { updatedAt: 'desc' },
      skip: input.skip,
      take: input.take,
    });
  }

  count(input: { tenantId: string; outletId: string }) {
    return this.db.modifier.count({
      where: { tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  findById(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.modifier.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
  }
}
