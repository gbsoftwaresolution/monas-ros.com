import { describe, expect, it, jest } from '@jest/globals';

import { DailyAggregationJob } from '../src/jobs/daily-aggregation.job.js';
import { JobRunner } from '../src/jobs/job-runner.js';

type TxMock = Record<string, unknown>;

describe('D2-03 Aggregation Jobs', () => {
  it('JobRunner runs for each outlet and backfill day', async () => {
    const aggregateOutletForDate = jest.fn();
    aggregateOutletForDate.mockImplementation(async () => ({
      dailySalesRows: 0,
      itemSalesRows: 0,
      taxRows: 0,
      paymentRows: 0,
      kitchenRows: 0,
    }));

    const dailyAggregationJob = { aggregateOutletForDate };

    const runner = new JobRunner(dailyAggregationJob as unknown as never);

    const businessDate = new Date(Date.UTC(2025, 11, 27));

    const result = await runner.runDailyAggregation({
      tenantId: 't1',
      outletIds: ['o1', 'o2'],
      businessDate,
      backfillDays: 1,
    });

    expect(result.datesRun).toEqual(['2025-12-27', '2025-12-26']);
    expect(result.outletsRun).toBe(2);
    expect(result.failures).toEqual([]);

    expect(dailyAggregationJob.aggregateOutletForDate).toHaveBeenCalledTimes(4);

    const calls = dailyAggregationJob.aggregateOutletForDate.mock.calls.map((c) => c[0] as { outletId: string; businessDate: Date; correlationId: string });
    expect(new Set(calls.map((c) => c.outletId))).toEqual(new Set(['o1', 'o2']));
    expect(new Set(calls.map((c) => c.businessDate.toISOString()))).toEqual(
      new Set([new Date(Date.UTC(2025, 11, 27)).toISOString(), new Date(Date.UTC(2025, 11, 26)).toISOString()]),
    );
    expect(calls.every((c) => typeof c.correlationId === 'string' && c.correlationId.startsWith('job-'))).toBe(true);
  });

  it('JobRunner records partial failures and continues', async () => {
    const aggregateOutletForDate = jest.fn(async (input: { outletId: string }) => {
        if (input.outletId === 'o2') throw new Error('boom');
        return {
          dailySalesRows: 0,
          itemSalesRows: 0,
          taxRows: 0,
          paymentRows: 0,
          kitchenRows: 0,
        };
      });

    const dailyAggregationJob = { aggregateOutletForDate };

    const runner = new JobRunner(dailyAggregationJob as unknown as never);

    const result = await runner.runDailyAggregation({
      tenantId: 't1',
      outletIds: ['o1', 'o2'],
      businessDate: new Date(Date.UTC(2025, 11, 27)),
    });

    expect(result.failures).toHaveLength(1);
    expect(result.failures[0]?.outletId).toBe('o2');
  });

  it('DailyAggregationJob aggregates and writes using a transaction', async () => {
    const tx: TxMock = { tx: true };

    const db = {
      $transaction: jest.fn(async (fn: (client: TxMock) => Promise<unknown>) => await fn(tx)),
    };

    const getOrdersForBusinessDate = jest.fn();
    getOrdersForBusinessDate.mockImplementation(async () => [
      {
        channel: 'POS',
        currency: 'SAR',
        grossSales: 1000,
        netSales: 950,
        discountsTotal: 50,
        taxTotal: 0,
        refundsTotal: 0,
        items: [{ itemId: 'i1', itemName: 'Burger', qty: 2, grossSales: 500 }],
      },
    ]);

    const getTaxLinesForBusinessDate = jest.fn();
    getTaxLinesForBusinessDate.mockImplementation(async () => [
      { channel: 'POS', taxType: 'VAT', taxRate: '5', taxableAmount: 950, taxAmount: 50 },
    ]);

    const getPaymentsForBusinessDate = jest.fn();
    getPaymentsForBusinessDate.mockImplementation(async () => [
      { channel: 'POS', provider: 'stripe', method: 'card', capturedAmount: 1000, refundedAmount: 0 },
    ]);

    const getKitchenTicketsForBusinessDate = jest.fn();
    getKitchenTicketsForBusinessDate.mockImplementation(async () => [
      { channel: 'POS', prepTimeSeconds: 120, isLate: false },
    ]);

    const source = {
      getOrdersForBusinessDate,
      getTaxLinesForBusinessDate,
      getPaymentsForBusinessDate,
      getKitchenTicketsForBusinessDate,
    };

    const dailySalesUpsertByKey = jest.fn();
    dailySalesUpsertByKey.mockImplementation(async () => ({ id: 'd1' }));
    const itemSalesUpsertByKey = jest.fn();
    itemSalesUpsertByKey.mockImplementation(async () => ({ id: 'i1' }));
    const taxUpsertByKey = jest.fn();
    taxUpsertByKey.mockImplementation(async () => ({ id: 't1' }));
    const paymentUpsertByKey = jest.fn();
    paymentUpsertByKey.mockImplementation(async () => ({ id: 'p1' }));
    const kitchenUpsertByKey = jest.fn();
    kitchenUpsertByKey.mockImplementation(async () => ({ id: 'k1' }));

    const dailySalesRepo = { upsertByKey: dailySalesUpsertByKey };
    const itemSalesRepo = { upsertByKey: itemSalesUpsertByKey };
    const taxRepo = { upsertByKey: taxUpsertByKey };
    const paymentRepo = { upsertByKey: paymentUpsertByKey };
    const kitchenRepo = { upsertByKey: kitchenUpsertByKey };

    const job = new DailyAggregationJob(
      db as unknown as never,
      source as unknown as never,
      dailySalesRepo as unknown as never,
      itemSalesRepo as unknown as never,
      taxRepo as unknown as never,
      paymentRepo as unknown as never,
      kitchenRepo as unknown as never,
    );

    const businessDate = new Date(Date.UTC(2025, 11, 27));

    const result = await job.aggregateOutletForDate({
      tenantId: 't1',
      outletId: 'o1',
      businessDate,
      correlationId: 'c1',
    });

    expect(db.$transaction).toHaveBeenCalledTimes(1);

    expect(dailySalesRepo.upsertByKey).toHaveBeenCalledWith(
      {
        tenantId: 't1',
        outletId: 'o1',
        businessDate,
        channel: 'POS',
        currency: 'SAR',
        grossSales: 1000,
        netSales: 950,
        discountsTotal: 50,
        taxTotal: 0,
        refundsTotal: 0,
        ordersCount: 1,
        averageOrderValue: 950,
      },
      tx,
    );

    expect(itemSalesRepo.upsertByKey).toHaveBeenCalledWith(
      {
        tenantId: 't1',
        outletId: 'o1',
        businessDate,
        channel: 'POS',
        itemId: 'i1',
        itemNameSnapshot: 'Burger',
        qtySold: 2,
        grossSales: 500,
      },
      tx,
    );

    expect(taxRepo.upsertByKey).toHaveBeenCalledWith(
      {
        tenantId: 't1',
        outletId: 'o1',
        businessDate,
        channel: 'POS',
        taxType: 'VAT',
        taxRate: '5',
        taxableAmount: 950,
        taxAmount: 50,
      },
      tx,
    );

    expect(paymentRepo.upsertByKey).toHaveBeenCalledWith(
      {
        tenantId: 't1',
        outletId: 'o1',
        businessDate,
        channel: 'POS',
        provider: 'stripe',
        method: 'card',
        capturedAmount: 1000,
        refundedAmount: 0,
      },
      tx,
    );

    expect(kitchenRepo.upsertByKey).toHaveBeenCalledWith(
      {
        tenantId: 't1',
        outletId: 'o1',
        businessDate,
        channel: 'POS',
        avgPrepTimeSeconds: 120,
        ticketsCount: 1,
        lateTicketsCount: 0,
      },
      tx,
    );

    expect(result).toEqual({
      dailySalesRows: 1,
      itemSalesRows: 1,
      taxRows: 1,
      paymentRows: 1,
      kitchenRows: 1,
    });
  });
});
