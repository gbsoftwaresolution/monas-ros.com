import { Injectable } from '@nestjs/common';

import { CatalogItemStatus } from '../../generated/prisma/index.js';
import { DatabaseService } from '../../database/database.service.js';

import type { CatalogDbClient } from './catalog-db-client.js';

@Injectable()
export class ItemsRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: CatalogDbClient): CatalogDbClient {
    return tx ?? this.db;
  }

  create(
    input: { tenantId: string; outletId: string; sku: string | null; type: unknown },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.item.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        sku: input.sku,
        // type is validated at DTO level; keep repository generic.
        type: input.type as never,
      },
    });
  }

  findActivePage(input: { tenantId: string; outletId: string; skip: number; take: number }) {
    return this.db.item.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        status: CatalogItemStatus.ACTIVE,
      },
      orderBy: { updatedAt: 'desc' },
      skip: input.skip,
      take: input.take,
    });
  }

  countActive(input: { tenantId: string; outletId: string }) {
    return this.db.item.count({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        status: CatalogItemStatus.ACTIVE,
      },
    });
  }

  countByIds(input: { tenantId: string; outletId: string; ids: string[] }) {
    return this.db.item.count({
      where: { tenantId: input.tenantId, outletId: input.outletId, id: { in: input.ids } },
    });
  }

  countActiveByIds(input: { tenantId: string; outletId: string; ids: string[] }) {
    return this.db.item.count({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        status: CatalogItemStatus.ACTIVE,
        id: { in: input.ids },
      },
    });
  }

  findById(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.item.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  findManyByIds(
    input: { tenantId: string; outletId: string; ids: string[] },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.item.findMany({
      where: { tenantId: input.tenantId, outletId: input.outletId, id: { in: input.ids } },
    });
  }

  updateById(
    input: { tenantId: string; outletId: string; id: string; sku?: string | null; type?: unknown },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.item.update({
      where: { id: input.id },
      data: {
        ...(input.sku !== undefined ? { sku: input.sku } : {}),
        ...(input.type !== undefined ? { type: input.type as never } : {}),
      },
    });
  }

  archiveById(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.item.update({
      where: { id: input.id },
      data: { status: CatalogItemStatus.ARCHIVED },
    });
  }
}
