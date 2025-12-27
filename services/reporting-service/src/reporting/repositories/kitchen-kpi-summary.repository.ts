import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type SalesChannel } from '../../generated/prisma/index.js';

import type { ReportingDbClient } from './reporting-db-client.js';

@Injectable()
export class KitchenKpiSummaryRepository {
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
      avgPrepTimeSeconds: number;
      ticketsCount: number;
      lateTicketsCount: number;
    },
    tx?: ReportingDbClient,
  ) {
    const prisma = this.client(tx);

    return prisma.kitchenKpiSummary.upsert({
      where: {
        tenantId_outletId_businessDate_channel: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          businessDate: input.businessDate,
          channel: input.channel,
        },
      },
      create: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: input.businessDate,
        channel: input.channel,
        avgPrepTimeSeconds: input.avgPrepTimeSeconds,
        ticketsCount: input.ticketsCount,
        lateTicketsCount: input.lateTicketsCount,
      },
      update: {
        avgPrepTimeSeconds: input.avgPrepTimeSeconds,
        ticketsCount: input.ticketsCount,
        lateTicketsCount: input.lateTicketsCount,
      },
    });
  }

  findRange(input: {
    tenantId: string;
    outletId: string;
    fromBusinessDate: Date;
    toBusinessDate: Date;
    channel?: SalesChannel;
  }) {
    return this.db.kitchenKpiSummary.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: { gte: input.fromBusinessDate, lte: input.toBusinessDate },
        ...(input.channel ? { channel: input.channel } : {}),
      },
      orderBy: [{ businessDate: 'asc' }, { avgPrepTimeSeconds: 'asc' }],
    });
  }
}
