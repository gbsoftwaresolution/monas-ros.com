import { jest, describe, it, expect } from '@jest/globals';

import { CombosRepository } from '../../src/catalog/repositories/combos.repository.js';

type DbMock = {
  combo: {
    create: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
    count: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
    update: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    combo: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };
}

describe('CombosRepository', () => {
  it('findById scopes by tenantId+outletId+id and includes items', async () => {
    const db = createDbMock();
    db.combo.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new CombosRepository(db as unknown as never);

    await repo.findById({ tenantId: 't1', outletId: 'o1', id: 'c1' });

    expect(db.combo.findFirst).toHaveBeenCalledWith({
      where: { id: 'c1', tenantId: 't1', outletId: 'o1' },
      include: { items: true },
    });
  });

  it('findPage scopes and paginates and includes items', async () => {
    const db = createDbMock();
    db.combo.findMany.mockReturnValue(Promise.resolve([]));

    const repo = new CombosRepository(db as unknown as never);

    await repo.findPage({ tenantId: 't1', outletId: 'o1', skip: 10, take: 5 });

    expect(db.combo.findMany).toHaveBeenCalledWith({
      where: { tenantId: 't1', outletId: 'o1' },
      orderBy: { updatedAt: 'desc' },
      skip: 10,
      take: 5,
      include: { items: true },
    });
  });

  it('count scopes by tenantId+outletId', async () => {
    const db = createDbMock();
    db.combo.count.mockReturnValue(Promise.resolve(0));

    const repo = new CombosRepository(db as unknown as never);

    await repo.count({ tenantId: 't1', outletId: 'o1' });

    expect(db.combo.count).toHaveBeenCalledWith({ where: { tenantId: 't1', outletId: 'o1' } });
  });

  it('create uses tx when provided and stamps tenant/outlet on nested items', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.combo.create.mockReturnValue(Promise.resolve({ id: 'c1' }));

    const repo = new CombosRepository(db as unknown as never);

    await repo.create(
      {
        tenantId: 't1',
        outletId: 'o1',
        status: 'ACTIVE',
        items: [
          { itemId: 'i1', qty: 2, sortOrder: 1 },
          { itemId: 'i2', qty: 1, sortOrder: 2 },
        ],
      },
      tx as unknown as never,
    );

    expect(tx.combo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: 't1',
          outletId: 'o1',
          status: 'ACTIVE',
          items: {
            create: [
              { tenantId: 't1', outletId: 'o1', itemId: 'i1', qty: 2, sortOrder: 1 },
              { tenantId: 't1', outletId: 'o1', itemId: 'i2', qty: 1, sortOrder: 2 },
            ],
          },
        }),
        include: { items: true },
      }),
    );
    expect(db.combo.create).not.toHaveBeenCalled();
  });

  it('updateById uses tx when provided and replaces items when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.combo.update.mockReturnValue(Promise.resolve({ id: 'c1' }));

    const repo = new CombosRepository(db as unknown as never);

    await repo.updateById(
      {
        tenantId: 't1',
        outletId: 'o1',
        id: 'c1',
        status: 'ARCHIVED',
        items: [{ itemId: 'i1', qty: 1, sortOrder: 0 }],
      },
      tx as unknown as never,
    );

    expect(tx.combo.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        status: 'ARCHIVED',
        items: {
          deleteMany: {},
          create: [{ tenantId: 't1', outletId: 'o1', itemId: 'i1', qty: 1, sortOrder: 0 }],
        },
      },
    });
    expect(db.combo.update).not.toHaveBeenCalled();
  });
});
