import { jest, describe, it, expect } from '@jest/globals';
import { TranslationsRepository } from '../../src/catalog/repositories/translations.repository.js';

describe('TranslationsRepository', () => {
  it('findByEntityIds scopes by tenantId+outletId and uses IN clause', async () => {
    const db = {
      translation: {
        findMany: jest.fn().mockReturnValue(Promise.resolve([])),
        upsert: jest.fn(),
      },
    };

    const repo = new TranslationsRepository(db as unknown as never);

    await repo.findByEntityIds({
      tenantId: 't1',
      outletId: 'o1',
      entityType: 'ITEM',
      entityIds: ['a', 'b'],
    });

    expect(db.translation.findMany).toHaveBeenCalledWith({
      where: {
        tenantId: 't1',
        outletId: 'o1',
        entityType: 'ITEM',
        entityId: { in: ['a', 'b'] },
      },
    });
  });

  it('upsertMany uses tx client', async () => {
    const db = {
      translation: {
        findMany: jest.fn(),
        upsert: jest.fn(),
      },
    };

    const tx = {
      translation: {
        upsert: jest.fn(),
      },
    };

    const repo = new TranslationsRepository(db as unknown as never);

    await repo.upsertMany(tx as unknown as never, [
      { where: { id: 'x' }, create: { id: 'x' }, update: { id: 'x' } },
      { where: { id: 'y' }, create: { id: 'y' }, update: { id: 'y' } },
    ]);

    expect(tx.translation.upsert).toHaveBeenCalledTimes(2);
    expect(db.translation.upsert).not.toHaveBeenCalled();
  });
});
