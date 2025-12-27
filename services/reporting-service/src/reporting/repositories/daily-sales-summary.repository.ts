import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type SalesChannel } from '../../generated/prisma/index.js';

import type { ReportingDbClient } from './reporting-db-client.js';

@Injectable()
export class DailySalesSummaryRepository {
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
      currency: string;

      grossSales: number;
      netSales: number;
      discountsTotal: number;
      taxTotal: number;
      refundsTotal: number;
      ordersCount: number;
      averageOrderValue: number;
    },
    tx?: ReportingDbClient,
  ) {
    const prisma = this.client(tx);

    return prisma.dailySalesSummary.upsert({
      where: {
        tenantId_outletId_businessDate_channel_currency: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          businessDate: input.businessDate,
          channel: input.channel,
          currency: input.currency,
        },
      },
      create: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: input.businessDate,
        channel: input.channel,
        currency: input.currency,
        grossSales: input.grossSales,
        netSales: input.netSales,
        discountsTotal: input.discountsTotal,
        taxTotal: input.taxTotal,
        refundsTotal: input.refundsTotal,
        ordersCount: input.ordersCount,
        averageOrderValue: input.averageOrderValue,
      },
      update: {
        grossSales: input.grossSales,
        netSales: input.netSales,
        discountsTotal: input.discountsTotal,
        taxTotal: input.taxTotal,
        refundsTotal: input.refundsTotal,
        ordersCount: input.ordersCount,
        averageOrderValue: input.averageOrderValue,
      },
    });
  }

  findRange(input: {
    tenantId: string;
    outletId: string;
    fromBusinessDate: Date;
    toBusinessDate: Date;
    channel?: SalesChannel;
    currency?: string;
  }) {
    return this.db.dailySalesSummary.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: { gte: input.fromBusinessDate, lte: input.toBusinessDate },
        ...(input.channel ? { channel: input.channel } : {}),
        ...(input.currency ? { currency: input.currency } : {}),
      },
      orderBy: { businessDate: 'asc' },
    });
  }
}
