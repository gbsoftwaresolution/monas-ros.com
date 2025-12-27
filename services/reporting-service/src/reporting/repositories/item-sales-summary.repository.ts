import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type SalesChannel } from '../../generated/prisma/index.js';

import type { ReportingDbClient } from './reporting-db-client.js';

@Injectable()
export class ItemSalesSummaryRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: ReportingDbClient): ReportingDbClient {
    return tx ?? this.db;
  }

  upsertByKey(
    input: {
      tenantId: string;
      outletId: string;
      businessDate: Date;
      channel: SalesChannel;
      itemId: string;
      itemNameSnapshot: string;
      qtySold: number;
      grossSales: number;
    },
    tx?: ReportingDbClient,
  ) {
    const prisma = this.client(tx);

    return prisma.itemSalesSummary.upsert({
      where: {
        tenantId_outletId_businessDate_channel_itemId: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          businessDate: input.businessDate,
          channel: input.channel,
          itemId: input.itemId,
        },
      },
      create: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: input.businessDate,
        channel: input.channel,
        itemId: input.itemId,
        itemNameSnapshot: input.itemNameSnapshot,
        qtySold: input.qtySold,
        grossSales: input.grossSales,
      },
      update: {
        itemNameSnapshot: input.itemNameSnapshot,
        qtySold: input.qtySold,
        grossSales: input.grossSales,
      },
    });
  }

  findRange(input: {
    tenantId: string;
    outletId: string;
    fromBusinessDate: Date;
    toBusinessDate: Date;
    channel?: SalesChannel;
    itemId?: string;
  }) {
    return this.db.itemSalesSummary.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: { gte: input.fromBusinessDate, lte: input.toBusinessDate },
        ...(input.channel ? { channel: input.channel } : {}),
        ...(input.itemId ? { itemId: input.itemId } : {}),
      },
      orderBy: [{ businessDate: 'asc' }, { grossSales: 'desc' }],
    });
  }
}
