import { jest, describe, it, expect } from '@jest/globals';

import { PriceBooksService } from '../../src/pricing/services/price-books.service.js';

function createTxDbMock() {
  return {} as unknown as never;
}

describe('PriceBooksService', () => {
  it('activate deactivates other active and activates target', async () => {
    const db = {
      $transaction: jest.fn(async (fnOrOps: unknown) => {
        if (typeof fnOrOps === 'function') {
          return await (fnOrOps as (tx: unknown) => Promise<unknown>)(createTxDbMock());
        }
        return await Promise.all(fnOrOps as Promise<unknown>[]);
      }),
    } as unknown as never;

    const priceBooksRepo = {
      findById: jest.fn(async () => ({ id: 'pb1', tenantId: 't1', outletId: 'o1', channel: 'POS', status: 'INACTIVE' })),
      deactivateOtherActiveForOutletChannel: jest.fn(async () => ({ count: 1 })),
      setStatusById: jest.fn(async () => ({ id: 'pb1' })),
      create: jest.fn(),
      findPage: jest.fn(),
      count: jest.fn(),
    };

    const svc = new PriceBooksService(db as never, priceBooksRepo as never);

    await svc.activate({ tenantId: 't1', outletId: 'o1', id: 'pb1' });

    expect(priceBooksRepo.deactivateOtherActiveForOutletChannel).toHaveBeenCalled();
    expect(priceBooksRepo.setStatusById).toHaveBeenCalledWith({ id: 'pb1', status: 'ACTIVE' }, expect.anything());
  });
});
