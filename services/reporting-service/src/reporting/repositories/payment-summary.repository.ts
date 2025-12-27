import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type SalesChannel } from '../../generated/prisma/index.js';

import type { ReportingDbClient } from './reporting-db-client.js';

@Injectable()
export class PaymentSummaryRepository {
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
      provider: string;
      method: string;
      capturedAmount: number;
      refundedAmount: number;
    },
    tx?: ReportingDbClient,
  ) {
    const prisma = this.client(tx);

    return prisma.paymentSummary.upsert({
      where: {
        tenantId_outletId_businessDate_channel_provider_method: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          businessDate: input.businessDate,
          channel: input.channel,
          provider: input.provider,
          method: input.method,
        },
      },
      create: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: input.businessDate,
        channel: input.channel,
        provider: input.provider,
        method: input.method,
        capturedAmount: input.capturedAmount,
        refundedAmount: input.refundedAmount,
      },
      update: {
        capturedAmount: input.capturedAmount,
        refundedAmount: input.refundedAmount,
      },
    });
  }

  findRange(input: {
    tenantId: string;
    outletId: string;
    fromBusinessDate: Date;
    toBusinessDate: Date;
    channel?: SalesChannel;
    provider?: string;
    method?: string;
  }) {
    return this.db.paymentSummary.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: { gte: input.fromBusinessDate, lte: input.toBusinessDate },
        ...(input.channel ? { channel: input.channel } : {}),
        ...(input.provider ? { provider: input.provider } : {}),
        ...(input.method ? { method: input.method } : {}),
      },
      orderBy: [{ businessDate: 'asc' }, { capturedAmount: 'desc' }],
    });
  }
}
