import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

import type { CatalogDbClient } from './catalog-db-client.js';

@Injectable()
export class TranslationsRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: CatalogDbClient): CatalogDbClient {
    return tx ?? this.db;
  }

  findByEntityIds(input: {
    tenantId: string;
    outletId: string;
    entityType: unknown;
    entityIds: string[];
  }) {
    return this.db.translation.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        entityType: input.entityType as never,
        entityId: { in: input.entityIds },
      },
    });
  }

  findByEntityId(input: {
    tenantId: string;
    outletId: string;
    entityType: unknown;
    entityId: string;
  }) {
    return this.db.translation.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        entityType: input.entityType as never,
        entityId: input.entityId,
      },
    });
  }

  async upsertMany(
    tx: CatalogDbClient,
    upserts: Array<{ where: unknown; create: unknown; update: unknown }>,
  ) {
    const prisma = this.client(tx);
    for (const upsert of upserts) {
      await prisma.translation.upsert(upsert as never);
    }
  }
}
