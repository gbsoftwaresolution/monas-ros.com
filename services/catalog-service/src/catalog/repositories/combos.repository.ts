import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

import type { CatalogDbClient } from './catalog-db-client.js';

@Injectable()
export class CombosRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: CatalogDbClient): CatalogDbClient {
    return tx ?? this.db;
  }

  create(
    input: {
      tenantId: string;
      outletId: string;
      status: unknown;
      items?: Array<{ itemId: string; qty: number; sortOrder: number }>;
    },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.combo.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        status: input.status as never,
        ...(input.items?.length
          ? {
              items: {
                create: input.items.map((it) => ({
                  tenantId: input.tenantId,
                  outletId: input.outletId,
                  itemId: it.itemId,
                  qty: it.qty,
                  sortOrder: it.sortOrder,
                })),
              },
            }
          : {}),
      },
      include: { items: true },
    });
  }

  findPage(input: { tenantId: string; outletId: string; skip: number; take: number }) {
    return this.db.combo.findMany({
      where: { tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { updatedAt: 'desc' },
      skip: input.skip,
      take: input.take,
      include: { items: true },
    });
  }

  count(input: { tenantId: string; outletId: string }) {
    return this.db.combo.count({ where: { tenantId: input.tenantId, outletId: input.outletId } });
  }

  findById(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.combo.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
      include: { items: true },
    });
  }

  updateById(
    input: {
      tenantId: string;
      outletId: string;
      id: string;
      status?: unknown;
      items?: Array<{ itemId: string; qty: number; sortOrder: number }>;
    },
    tx?: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.combo.update({
      where: { id: input.id },
      data: {
        ...(input.status !== undefined ? { status: input.status as never } : {}),
        ...(input.items
          ? {
              items: {
                deleteMany: {},
                create: input.items.map((it) => ({
                  tenantId: input.tenantId,
                  outletId: input.outletId,
                  itemId: it.itemId,
                  qty: it.qty,
                  sortOrder: it.sortOrder,
                })),
              },
            }
          : {}),
      },
    });
  }
}
