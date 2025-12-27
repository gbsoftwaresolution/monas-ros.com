import { jest, describe, it, expect } from '@jest/globals';

import { KitchenKpiSummaryRepository } from '../../src/reporting/repositories/kitchen-kpi-summary.repository.js';

type DbMock = {
  kitchenKpiSummary: {
    upsert: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    kitchenKpiSummary: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
  };
}

describe('KitchenKpiSummaryRepository', () => {
  it('upsertByKey uses composite unique key', async () => {
    const db = createDbMock();
    db.kitchenKpiSummary.upsert.mockResolvedValue({ id: 'k1' });

    const repo = new KitchenKpiSummaryRepository(db as unknown as never);

    await repo.upsertByKey({
      tenantId: 't1',
      outletId: 'o1',
      businessDate: new Date('2025-12-27'),
      channel: 'POS' as never,
      avgPrepTimeSeconds: 120,
      ticketsCount: 10,
      lateTicketsCount: 2,
    });

    expect(db.kitchenKpiSummary.upsert).toHaveBeenCalledWith({
      where: {
        tenantId_outletId_businessDate_channel: {
          tenantId: 't1',
          outletId: 'o1',
          businessDate: new Date('2025-12-27'),
          channel: 'POS',
        },
      },
      create: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: new Date('2025-12-27'),
        channel: 'POS',
        avgPrepTimeSeconds: 120,
        ticketsCount: 10,
        lateTicketsCount: 2,
      },
      update: {
        avgPrepTimeSeconds: 120,
        ticketsCount: 10,
        lateTicketsCount: 2,
      },
    });
  });

  it('findRange scopes and orders by businessDate asc then avgPrepTimeSeconds asc', async () => {
    const db = createDbMock();
    db.kitchenKpiSummary.findMany.mockResolvedValue([]);

    const repo = new KitchenKpiSummaryRepository(db as unknown as never);

    await repo.findRange({
      tenantId: 't1',
      outletId: 'o1',
      fromBusinessDate: new Date('2025-12-01'),
      toBusinessDate: new Date('2025-12-31'),
      channel: 'KIOSK' as never,
    });

    expect(db.kitchenKpiSummary.findMany).toHaveBeenCalledWith({
      where: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: { gte: new Date('2025-12-01'), lte: new Date('2025-12-31') },
        channel: 'KIOSK',
      },
      orderBy: [{ businessDate: 'asc' }, { avgPrepTimeSeconds: 'asc' }],
    });
  });
});
