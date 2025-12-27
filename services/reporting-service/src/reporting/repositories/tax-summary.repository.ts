import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type SalesChannel, type TaxType } from '../../generated/prisma/index.js';

import type { ReportingDbClient } from './reporting-db-client.js';

@Injectable()
export class TaxSummaryRepository {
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
      taxType: TaxType;
      taxRate: string;
      taxableAmount: number;
      taxAmount: number;
    },
    tx?: ReportingDbClient,
  ) {
    const prisma = this.client(tx);

    return prisma.taxSummary.upsert({
      where: {
        tenantId_outletId_businessDate_channel_taxType_taxRate: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          businessDate: input.businessDate,
          channel: input.channel,
          taxType: input.taxType,
          taxRate: input.taxRate,
        },
      },
      create: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: input.businessDate,
        channel: input.channel,
        taxType: input.taxType,
        taxRate: input.taxRate,
        taxableAmount: input.taxableAmount,
        taxAmount: input.taxAmount,
      },
      update: {
        taxableAmount: input.taxableAmount,
        taxAmount: input.taxAmount,
      },
    });
  }

  findRange(input: {
    tenantId: string;
    outletId: string;
    fromBusinessDate: Date;
    toBusinessDate: Date;
    channel?: SalesChannel;
    taxType?: TaxType;
  }) {
    return this.db.taxSummary.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: { gte: input.fromBusinessDate, lte: input.toBusinessDate },
        ...(input.channel ? { channel: input.channel } : {}),
        ...(input.taxType ? { taxType: input.taxType } : {}),
      },
      orderBy: [{ businessDate: 'asc' }, { taxAmount: 'desc' }],
    });
  }
}
