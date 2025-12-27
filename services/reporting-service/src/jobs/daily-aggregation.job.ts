import { Inject, Injectable } from '@nestjs/common';

import { createLogger, runWithRequestContext } from '@monas-ros/observability';

import { DatabaseService } from '../database/database.service.js';
import { aggregateKitchenKpis } from '../reporting/aggregators/kitchen.aggregator.js';
import { aggregateOrders } from '../reporting/aggregators/orders.aggregator.js';
import { aggregatePayments } from '../reporting/aggregators/payments.aggregator.js';
import { aggregateTax } from '../reporting/aggregators/invoices.aggregator.js';
import { DailySalesSummaryRepository } from '../reporting/repositories/daily-sales-summary.repository.js';
import { ItemSalesSummaryRepository } from '../reporting/repositories/item-sales-summary.repository.js';
import { TaxSummaryRepository } from '../reporting/repositories/tax-summary.repository.js';
import { PaymentSummaryRepository } from '../reporting/repositories/payment-summary.repository.js';
import { KitchenKpiSummaryRepository } from '../reporting/repositories/kitchen-kpi-summary.repository.js';

import { REPORTING_SOURCE_DATA_PROVIDER, type ReportingSourceDataProvider } from './source-data.provider.js';

export type AggregateOutletForDateInput = {
  tenantId: string;
  outletId: string;
  businessDate: Date;
  correlationId: string;
};

export type AggregateOutletForDateResult = {
  dailySalesRows: number;
  itemSalesRows: number;
  taxRows: number;
  paymentRows: number;
  kitchenRows: number;
};

@Injectable()
export class DailyAggregationJob {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'reporting-service' }).child({
    job: 'daily-aggregation',
  });

  constructor(
    private readonly db: DatabaseService,
    @Inject(REPORTING_SOURCE_DATA_PROVIDER) private readonly source: ReportingSourceDataProvider,
    private readonly dailySalesRepo: DailySalesSummaryRepository,
    private readonly itemSalesRepo: ItemSalesSummaryRepository,
    private readonly taxRepo: TaxSummaryRepository,
    private readonly paymentRepo: PaymentSummaryRepository,
    private readonly kitchenRepo: KitchenKpiSummaryRepository,
  ) {}

  async aggregateOutletForDate(input: AggregateOutletForDateInput): Promise<AggregateOutletForDateResult> {
    return runWithRequestContext({ correlationId: input.correlationId, tenantId: input.tenantId, outletId: input.outletId }, async () => {
      const [orders, taxLines, payments, tickets] = await Promise.all([
        this.source.getOrdersForBusinessDate({ tenantId: input.tenantId, outletId: input.outletId, businessDate: input.businessDate }),
        this.source.getTaxLinesForBusinessDate({ tenantId: input.tenantId, outletId: input.outletId, businessDate: input.businessDate }),
        this.source.getPaymentsForBusinessDate({ tenantId: input.tenantId, outletId: input.outletId, businessDate: input.businessDate }),
        this.source.getKitchenTicketsForBusinessDate({ tenantId: input.tenantId, outletId: input.outletId, businessDate: input.businessDate }),
      ]);

      const { dailySales, itemSales } = aggregateOrders({ orders });
      const tax = aggregateTax({ taxLines });
      const payment = aggregatePayments({ payments });
      const kitchen = aggregateKitchenKpis({ tickets });

      await this.db.$transaction(async (tx) => {
        await Promise.all(
          dailySales.map((row) =>
            this.dailySalesRepo.upsertByKey(
              {
                tenantId: input.tenantId,
                outletId: input.outletId,
                businessDate: input.businessDate,
                channel: row.channel,
                currency: row.currency,
                grossSales: row.grossSales,
                netSales: row.netSales,
                discountsTotal: row.discountsTotal,
                taxTotal: row.taxTotal,
                refundsTotal: row.refundsTotal,
                ordersCount: row.ordersCount,
                averageOrderValue: row.averageOrderValue,
              },
              tx,
            ),
          ),
        );

        await Promise.all(
          itemSales.map((row) =>
            this.itemSalesRepo.upsertByKey(
              {
                tenantId: input.tenantId,
                outletId: input.outletId,
                businessDate: input.businessDate,
                channel: row.channel,
                itemId: row.itemId,
                itemNameSnapshot: row.itemNameSnapshot,
                qtySold: row.qtySold,
                grossSales: row.grossSales,
              },
              tx,
            ),
          ),
        );

        await Promise.all(
          tax.map((row) =>
            this.taxRepo.upsertByKey(
              {
                tenantId: input.tenantId,
                outletId: input.outletId,
                businessDate: input.businessDate,
                channel: row.channel,
                taxType: row.taxType,
                taxRate: row.taxRate,
                taxableAmount: row.taxableAmount,
                taxAmount: row.taxAmount,
              },
              tx,
            ),
          ),
        );

        await Promise.all(
          payment.map((row) =>
            this.paymentRepo.upsertByKey(
              {
                tenantId: input.tenantId,
                outletId: input.outletId,
                businessDate: input.businessDate,
                channel: row.channel,
                provider: row.provider,
                method: row.method,
                capturedAmount: row.capturedAmount,
                refundedAmount: row.refundedAmount,
              },
              tx,
            ),
          ),
        );

        await Promise.all(
          kitchen.map((row) =>
            this.kitchenRepo.upsertByKey(
              {
                tenantId: input.tenantId,
                outletId: input.outletId,
                businessDate: input.businessDate,
                channel: row.channel,
                avgPrepTimeSeconds: row.avgPrepTimeSeconds,
                ticketsCount: row.ticketsCount,
                lateTicketsCount: row.lateTicketsCount,
              },
              tx,
            ),
          ),
        );
      });

      const result: AggregateOutletForDateResult = {
        dailySalesRows: dailySales.length,
        itemSalesRows: itemSales.length,
        taxRows: tax.length,
        paymentRows: payment.length,
        kitchenRows: kitchen.length,
      };

      this.logger.info('aggregation.completed', {
        tenantId: input.tenantId,
        outletId: input.outletId,
        businessDate: input.businessDate.toISOString(),
        ...result,
      });

      return result;
    });
  }
}
