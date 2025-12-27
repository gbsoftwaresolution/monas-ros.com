import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import type { InvoiceNumberSeries } from '../../generated/prisma/index.js';

@Injectable()
export class InvoiceNumberSeriesRepository {
  constructor(private readonly db: DatabaseService) {}

  async upsertSeries(input: {
    tenantId: string;
    outletId: string;
    country: string;
    fiscalYear: number;
    prefix: string;
  }): Promise<InvoiceNumberSeries> {
    return this.db.invoiceNumberSeries.upsert({
      where: {
        tenantId_outletId_country_fiscalYear_prefix: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          country: input.country,
          fiscalYear: input.fiscalYear,
          prefix: input.prefix,
        },
      },
      create: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        country: input.country,
        fiscalYear: input.fiscalYear,
        prefix: input.prefix,
        nextNumber: 1,
      },
      update: {},
    });
  }

  async allocateNextInvoiceNumber(input: {
    tenantId: string;
    outletId: string;
    country: string;
    fiscalYear: number;
    prefix: string;
  }): Promise<{ invoiceNumber: string; sequence: number }> {
    return this.db.$transaction(async (tx) => {
      const series = await tx.invoiceNumberSeries.upsert({
        where: {
          tenantId_outletId_country_fiscalYear_prefix: {
            tenantId: input.tenantId,
            outletId: input.outletId,
            country: input.country,
            fiscalYear: input.fiscalYear,
            prefix: input.prefix,
          },
        },
        create: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          country: input.country,
          fiscalYear: input.fiscalYear,
          prefix: input.prefix,
          nextNumber: 1,
        },
        update: {},
      });

      const sequence = series.nextNumber;

      await tx.invoiceNumberSeries.update({
        where: { id: series.id },
        data: { nextNumber: { increment: 1 } },
      });

      return { invoiceNumber: `${series.prefix}${sequence}`, sequence };
    });
  }
}
