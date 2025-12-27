import { jest, describe, it, expect } from '@jest/globals';

import { PriceResolutionService } from '../../src/pricing/services/price-resolution.service.js';

describe('PriceResolutionService', () => {
  it('resolveBatch does one item query and reports missing', async () => {
    const priceBooksRepo = {
      findActiveByOutletAndChannel: jest.fn(async () => ({ id: 'pb1' })),
    };

    const itemsRepo = {
      findManyByPriceBookIdAndItemIds: jest.fn(async () => [
        { itemId: 'i1', price: '9.99', currency: 'USD' },
      ]),
      findByPriceBookIdAndItemId: jest.fn(),
    };

    const svc = new PriceResolutionService(priceBooksRepo as never, itemsRepo as never);

    const res = await svc.resolveBatch({ tenantId: 't1', outletId: 'o1', channel: 'POS' as never, itemIds: ['i1', 'i2', 'i1'] });

    expect(priceBooksRepo.findActiveByOutletAndChannel).toHaveBeenCalledWith({ tenantId: 't1', outletId: 'o1', channel: 'POS' });
    expect(itemsRepo.findManyByPriceBookIdAndItemIds).toHaveBeenCalledWith({ priceBookId: 'pb1', itemIds: ['i1', 'i2'] });
    expect(res.data).toHaveLength(1);
    expect(res.missing).toEqual(['i2']);
  });
});
