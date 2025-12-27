import { jest, describe, it, expect } from '@jest/globals';

import { PriceBookItemsRepository } from '../../src/pricing/repositories/price-book-items.repository.js';

type DbMock = {
  priceBookItem: {
    upsert: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    priceBookItem: {
      upsert: jest.fn(),
      findFirst: jest.fn(),
    },
  };
}

describe('PriceBookItemsRepository', () => {
  it('upsertForPriceBook uses composite unique where', async () => {
    const db = createDbMock();
    db.priceBookItem.upsert.mockReturnValue(Promise.resolve({ id: 'pbi1' }));

    const repo = new PriceBookItemsRepository(db as unknown as never);

    await repo.upsertForPriceBook({ priceBookId: 'pb1', itemId: 'i1', price: '9.99', currency: 'USD' });

    expect(db.priceBookItem.upsert).toHaveBeenCalledWith({
      where: { priceBookId_itemId: { priceBookId: 'pb1', itemId: 'i1' } },
      create: { priceBookId: 'pb1', itemId: 'i1', price: '9.99', currency: 'USD' },
      update: { price: '9.99', currency: 'USD' },
    });
  });

  it('findByPriceBookIdAndItemId filters by both keys', async () => {
    const db = createDbMock();
    db.priceBookItem.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new PriceBookItemsRepository(db as unknown as never);

    await repo.findByPriceBookIdAndItemId({ priceBookId: 'pb1', itemId: 'i1' });

    expect(db.priceBookItem.findFirst).toHaveBeenCalledWith({ where: { priceBookId: 'pb1', itemId: 'i1' } });
  });

  it('findActivePriceForItem scopes to active priceBook by tenant+outlet+channel', async () => {
    const db = createDbMock();
    db.priceBookItem.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new PriceBookItemsRepository(db as unknown as never);

    await repo.findActivePriceForItem({ tenantId: 't1', outletId: 'o1', channel: 'ONLINE', itemId: 'i1' } as unknown as never);

    expect(db.priceBookItem.findFirst).toHaveBeenCalledWith({
      where: {
        itemId: 'i1',
        priceBook: { tenantId: 't1', outletId: 'o1', channel: 'ONLINE', status: 'ACTIVE' },
      },
    });
  });
});
