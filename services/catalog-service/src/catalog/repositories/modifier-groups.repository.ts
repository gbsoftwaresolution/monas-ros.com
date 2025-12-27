import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

import type { CatalogDbClient } from './catalog-db-client.js';

@Injectable()
export class ModifierGroupsRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: CatalogDbClient): CatalogDbClient {
    return tx ?? this.db;
  }

  create(
    input: { tenantId: string; outletId: string; selectionType: unknown; min: number; max: number },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.modifierGroup.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        selectionType: input.selectionType as never,
        min: input.min,
        max: input.max,
      },
    });
  }

  findPage(input: { tenantId: string; outletId: string; skip: number; take: number }) {
    return this.db.modifierGroup.findMany({
      where: { tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { updatedAt: 'desc' },
      skip: input.skip,
      take: input.take,
    });
  }

  count(input: { tenantId: string; outletId: string }) {
    return this.db.modifierGroup.count({
      where: { tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  findById(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.modifierGroup.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  existsById(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.modifierGroup.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
      select: { id: true },
    });
  }

  updateById(
    input: {
      tenantId: string;
      outletId: string;
      id: string;
      selectionType?: unknown;
      min?: number;
      max?: number;
    },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.modifierGroup.update({
      where: { id: input.id },
      data: {
        ...(input.selectionType !== undefined
          ? { selectionType: input.selectionType as never }
          : {}),
        ...(input.min !== undefined ? { min: input.min } : {}),
        ...(input.max !== undefined ? { max: input.max } : {}),
      },
    });
  }
}
