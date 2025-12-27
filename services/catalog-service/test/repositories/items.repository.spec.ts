import { jest, describe, it, expect } from '@jest/globals';
import { ItemsRepository } from '../../src/catalog/repositories/items.repository.js';

function createDbMock() {
  return {
    item: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };
}

describe('ItemsRepository', () => {
  it('findById scopes by tenantId+outletId+id', async () => {
    const db = createDbMock();
    db.item.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new ItemsRepository(db as unknown as never);

    await repo.findById({ tenantId: 't1', outletId: 'o1', id: 'i1' });

    expect(db.item.findFirst).toHaveBeenCalledWith({
      where: { id: 'i1', tenantId: 't1', outletId: 'o1' },
    });
  });

  it('findActivePage filters ACTIVE and paginates', async () => {
    const db = createDbMock();
    db.item.findMany.mockReturnValue(Promise.resolve([]));

    const repo = new ItemsRepository(db as unknown as never);

    await repo.findActivePage({ tenantId: 't1', outletId: 'o1', skip: 50, take: 50 });

    expect(db.item.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { tenantId: 't1', outletId: 'o1', status: 'ACTIVE' },
        orderBy: { updatedAt: 'desc' },
        skip: 50,
        take: 50,
      }),
    );
  });

  it('create uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.item.create.mockReturnValue(Promise.resolve({ id: 'i1' }));

    const repo = new ItemsRepository(db as unknown as never);

    await repo.create(
      { tenantId: 't1', outletId: 'o1', sku: null, type: 'FOOD' },
      tx as unknown as never,
    );

    expect(tx.item.create).toHaveBeenCalled();
    expect(db.item.create).not.toHaveBeenCalled();
  });

  it('findManyByIds scopes by tenantId+outletId+ids', async () => {
    const db = createDbMock();
    db.item.findMany.mockReturnValue(Promise.resolve([]));

    const repo = new ItemsRepository(db as unknown as never);

    await repo.findManyByIds({ tenantId: 't1', outletId: 'o1', ids: ['i1', 'i2'] });

    expect(db.item.findMany).toHaveBeenCalledWith({
      where: { tenantId: 't1', outletId: 'o1', id: { in: ['i1', 'i2'] } },
    });
  });
});
