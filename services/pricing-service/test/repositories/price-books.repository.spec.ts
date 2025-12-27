import { jest, describe, it, expect } from '@jest/globals';

import { PriceBooksRepository } from '../../src/pricing/repositories/price-books.repository.js';

type DbMock = {
  priceBook: {
    create: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
    update: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    priceBook: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };
}

describe('PriceBooksRepository', () => {
  it('create defaults status to INACTIVE', async () => {
    const db = createDbMock();
    db.priceBook.create.mockReturnValue(Promise.resolve({ id: 'pb1' }));

    const repo = new PriceBooksRepository(db as unknown as never);

    await repo.create({ tenantId: 't1', outletId: 'o1', channel: 'POS' } as unknown as never);

    expect(db.priceBook.create).toHaveBeenCalledWith({
      data: {
        tenantId: 't1',
        outletId: 'o1',
        channel: 'POS',
        status: 'INACTIVE',
      },
    });
  });

  it('findById scopes by tenantId+outletId+id', async () => {
    const db = createDbMock();
    db.priceBook.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new PriceBooksRepository(db as unknown as never);

    await repo.findById({ tenantId: 't1', outletId: 'o1', id: 'pb1' });

    expect(db.priceBook.findFirst).toHaveBeenCalledWith({ where: { id: 'pb1', tenantId: 't1', outletId: 'o1' } });
  });

  it('findActiveByOutletAndChannel filters ACTIVE and orders by updatedAt desc', async () => {
    const db = createDbMock();
    db.priceBook.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new PriceBooksRepository(db as unknown as never);

    await repo.findActiveByOutletAndChannel({ tenantId: 't1', outletId: 'o1', channel: 'KIOSK' } as unknown as never);

    expect(db.priceBook.findFirst).toHaveBeenCalledWith({
      where: { tenantId: 't1', outletId: 'o1', channel: 'KIOSK', status: 'ACTIVE' },
      orderBy: { updatedAt: 'desc' },
    });
  });

  it('setStatusById uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.priceBook.update.mockReturnValue(Promise.resolve({ id: 'pb1' }));

    const repo = new PriceBooksRepository(db as unknown as never);

    await repo.setStatusById({ id: 'pb1', status: 'ACTIVE' } as unknown as never, tx as unknown as never);

    expect(tx.priceBook.update).toHaveBeenCalledWith({ where: { id: 'pb1' }, data: { status: 'ACTIVE' } });
    expect(db.priceBook.update).not.toHaveBeenCalled();
  });
});
