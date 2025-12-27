import { jest, describe, it, expect } from '@jest/globals';

import { DailySalesSummaryRepository } from '../../src/reporting/repositories/daily-sales-summary.repository.js';

type DbMock = {
  dailySalesSummary: {
    upsert: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    dailySalesSummary: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
  };
}

describe('DailySalesSummaryRepository', () => {
  it('upsertByKey uses composite unique key', async () => {
    const db = createDbMock();
    db.dailySalesSummary.upsert.mockResolvedValue({ id: 'd1' });

    const repo = new DailySalesSummaryRepository(db as unknown as never);

    await repo.upsertByKey({
      tenantId: 't1',
      outletId: 'o1',
      businessDate: new Date('2025-12-27'),
      channel: 'POS' as never,
      currency: 'SAR',
      grossSales: 1000,
      netSales: 950,
      discountsTotal: 50,
      taxTotal: 0,
      refundsTotal: 0,
      ordersCount: 1,
      averageOrderValue: 950,
    });

    expect(db.dailySalesSummary.upsert).toHaveBeenCalledWith({
      where: {
        tenantId_outletId_businessDate_channel_currency: {
          tenantId: 't1',
          outletId: 'o1',
          businessDate: new Date('2025-12-27'),
          channel: 'POS',
          currency: 'SAR',
        },
      },
      create: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: new Date('2025-12-27'),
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
      update: {
        grossSales: 1000,
        netSales: 950,
        discountsTotal: 50,
        taxTotal: 0,
        refundsTotal: 0,
        ordersCount: 1,
        averageOrderValue: 950,
      },
    });
  });

  it('findRange scopes by tenantId+outletId and filters date range', async () => {
    const db = createDbMock();
    db.dailySalesSummary.findMany.mockResolvedValue([]);

    const repo = new DailySalesSummaryRepository(db as unknown as never);

    await repo.findRange({
      tenantId: 't1',
      outletId: 'o1',
      fromBusinessDate: new Date('2025-12-01'),
      toBusinessDate: new Date('2025-12-31'),
      channel: 'KIOSK' as never,
      currency: 'SAR',
    });

    expect(db.dailySalesSummary.findMany).toHaveBeenCalledWith({
      where: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: { gte: new Date('2025-12-01'), lte: new Date('2025-12-31') },
        channel: 'KIOSK',
        currency: 'SAR',
      },
      orderBy: { businessDate: 'asc' },
    });
  });
});
