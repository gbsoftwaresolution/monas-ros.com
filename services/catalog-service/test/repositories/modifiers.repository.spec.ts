import { jest, describe, it, expect } from '@jest/globals';

import { ModifiersRepository } from '../../src/catalog/repositories/modifiers.repository.js';

type DbMock = {
  modifier: {
    create: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
    count: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    modifier: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
    },
  };
}

describe('ModifiersRepository', () => {
  it('findById scopes by tenantId+outletId+id', async () => {
    const db = createDbMock();
    db.modifier.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new ModifiersRepository(db as unknown as never);

    await repo.findById({ tenantId: 't1', outletId: 'o1', id: 'm1' });

    expect(db.modifier.findFirst).toHaveBeenCalledWith({
      where: { id: 'm1', tenantId: 't1', outletId: 'o1' },
    });
  });

  it('findPage scopes and paginates', async () => {
    const db = createDbMock();
    db.modifier.findMany.mockReturnValue(Promise.resolve([]));

    const repo = new ModifiersRepository(db as unknown as never);

    await repo.findPage({ tenantId: 't1', outletId: 'o1', skip: 0, take: 25 });

    expect(db.modifier.findMany).toHaveBeenCalledWith({
      where: { tenantId: 't1', outletId: 'o1' },
      orderBy: { updatedAt: 'desc' },
      skip: 0,
      take: 25,
    });
  });

  it('count scopes by tenantId+outletId', async () => {
    const db = createDbMock();
    db.modifier.count.mockReturnValue(Promise.resolve(0));

    const repo = new ModifiersRepository(db as unknown as never);

    await repo.count({ tenantId: 't1', outletId: 'o1' });

    expect(db.modifier.count).toHaveBeenCalledWith({ where: { tenantId: 't1', outletId: 'o1' } });
  });

  it('create uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.modifier.create.mockReturnValue(Promise.resolve({ id: 'm1' }));

    const repo = new ModifiersRepository(db as unknown as never);

    await repo.create(
      { tenantId: 't1', outletId: 'o1', modifierGroupId: 'mg1' },
      tx as unknown as never,
    );

    expect(tx.modifier.create).toHaveBeenCalledWith({
      data: {
        tenantId: 't1',
        outletId: 'o1',
        modifierGroupId: 'mg1',
      },
    });
    expect(db.modifier.create).not.toHaveBeenCalled();
  });
});
