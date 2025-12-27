import { jest, describe, it, expect } from '@jest/globals';

import { ItemSalesSummaryRepository } from '../../src/reporting/repositories/item-sales-summary.repository.js';

type DbMock = {
  itemSalesSummary: {
    upsert: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    itemSalesSummary: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
  };
}

describe('ItemSalesSummaryRepository', () => {
  it('upsertByKey uses composite unique key', async () => {
    const db = createDbMock();
    db.itemSalesSummary.upsert.mockResolvedValue({ id: 'i1' });

    const repo = new ItemSalesSummaryRepository(db as unknown as never);

    await repo.upsertByKey({
      tenantId: 't1',
      outletId: 'o1',
      businessDate: new Date('2025-12-27'),
      channel: 'POS' as never,
      itemId: 'item-1',
      itemNameSnapshot: 'Burger',
      qtySold: 3,
      grossSales: 1200,
    });

    expect(db.itemSalesSummary.upsert).toHaveBeenCalledWith({
      where: {
        tenantId_outletId_businessDate_channel_itemId: {
          tenantId: 't1',
          outletId: 'o1',
          businessDate: new Date('2025-12-27'),
          channel: 'POS',
          itemId: 'item-1',
        },
      },
      create: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: new Date('2025-12-27'),
        channel: 'POS',
        itemId: 'item-1',
        itemNameSnapshot: 'Burger',
        qtySold: 3,
        grossSales: 1200,
      },
      update: {
        itemNameSnapshot: 'Burger',
        qtySold: 3,
        grossSales: 1200,
      },
    });
  });

  it('findRange scopes and orders by businessDate asc then grossSales desc', async () => {
    const db = createDbMock();
    db.itemSalesSummary.findMany.mockResolvedValue([]);

    const repo = new ItemSalesSummaryRepository(db as unknown as never);

    await repo.findRange({
      tenantId: 't1',
      outletId: 'o1',
      fromBusinessDate: new Date('2025-12-01'),
      toBusinessDate: new Date('2025-12-31'),
      channel: 'ONLINE' as never,
      itemId: 'item-1',
    });

    expect(db.itemSalesSummary.findMany).toHaveBeenCalledWith({
      where: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: { gte: new Date('2025-12-01'), lte: new Date('2025-12-31') },
        channel: 'ONLINE',
        itemId: 'item-1',
      },
      orderBy: [{ businessDate: 'asc' }, { grossSales: 'desc' }],
    });
  });
});
