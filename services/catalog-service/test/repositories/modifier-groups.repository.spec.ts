import { jest, describe, it, expect } from '@jest/globals';

import { ModifierGroupsRepository } from '../../src/catalog/repositories/modifier-groups.repository.js';

type DbMock = {
  modifierGroup: {
    create: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
    count: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
    update: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    modifierGroup: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };
}

describe('ModifierGroupsRepository', () => {
  it('findById scopes by tenantId+outletId+id', async () => {
    const db = createDbMock();
    db.modifierGroup.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new ModifierGroupsRepository(db as unknown as never);

    await repo.findById({ tenantId: 't1', outletId: 'o1', id: 'mg1' });

    expect(db.modifierGroup.findFirst).toHaveBeenCalledWith({
      where: { id: 'mg1', tenantId: 't1', outletId: 'o1' },
    });
  });

  it('existsById scopes and selects id only', async () => {
    const db = createDbMock();
    db.modifierGroup.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new ModifierGroupsRepository(db as unknown as never);

    await repo.existsById({ tenantId: 't1', outletId: 'o1', id: 'mg1' });

    expect(db.modifierGroup.findFirst).toHaveBeenCalledWith({
      where: { id: 'mg1', tenantId: 't1', outletId: 'o1' },
      select: { id: true },
    });
  });

  it('findPage scopes and paginates', async () => {
    const db = createDbMock();
    db.modifierGroup.findMany.mockReturnValue(Promise.resolve([]));

    const repo = new ModifierGroupsRepository(db as unknown as never);

    await repo.findPage({ tenantId: 't1', outletId: 'o1', skip: 20, take: 10 });

    expect(db.modifierGroup.findMany).toHaveBeenCalledWith({
      where: { tenantId: 't1', outletId: 'o1' },
      orderBy: { updatedAt: 'desc' },
      skip: 20,
      take: 10,
    });
  });

  it('count scopes by tenantId+outletId', async () => {
    const db = createDbMock();
    db.modifierGroup.count.mockReturnValue(Promise.resolve(0));

    const repo = new ModifierGroupsRepository(db as unknown as never);

    await repo.count({ tenantId: 't1', outletId: 'o1' });

    expect(db.modifierGroup.count).toHaveBeenCalledWith({
      where: { tenantId: 't1', outletId: 'o1' },
    });
  });

  it('create uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.modifierGroup.create.mockReturnValue(Promise.resolve({ id: 'mg1' }));

    const repo = new ModifierGroupsRepository(db as unknown as never);

    await repo.create(
      { tenantId: 't1', outletId: 'o1', selectionType: 'SINGLE', min: 0, max: 1 },
      tx as unknown as never,
    );

    expect(tx.modifierGroup.create).toHaveBeenCalledWith({
      data: {
        tenantId: 't1',
        outletId: 'o1',
        selectionType: 'SINGLE',
        min: 0,
        max: 1,
      },
    });
    expect(db.modifierGroup.create).not.toHaveBeenCalled();
  });

  it('updateById uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.modifierGroup.update.mockReturnValue(Promise.resolve({ id: 'mg1' }));

    const repo = new ModifierGroupsRepository(db as unknown as never);

    await repo.updateById(
      { tenantId: 't1', outletId: 'o1', id: 'mg1', selectionType: 'MULTI', min: 1, max: 3 },
      tx as unknown as never,
    );

    expect(tx.modifierGroup.update).toHaveBeenCalledWith({
      where: { id: 'mg1' },
      data: { selectionType: 'MULTI', min: 1, max: 3 },
    });
    expect(db.modifierGroup.update).not.toHaveBeenCalled();
  });
});
