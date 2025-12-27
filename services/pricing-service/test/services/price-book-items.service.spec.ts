import { ConflictException } from '@nestjs/common';
import { jest, describe, it, expect } from '@jest/globals';

import { PriceBookItemsService } from '../../src/pricing/services/price-book-items.service.js';

describe('PriceBookItemsService', () => {
  it('rejects create when currency differs from existing items in price book', async () => {
    const db = {
      $transaction: jest.fn(async (fn: (tx: unknown) => Promise<unknown>) => await fn({} as unknown)),
    } as unknown as never;

    const priceBooksRepo = {
      findById: jest.fn(async () => ({ id: 'pb1', tenantId: 't1', outletId: 'o1' })),
    };

    const itemsRepo = {
      findAnyCurrencyInPriceBook: jest.fn(async () => ({ currency: 'USD' })),
      upsertForPriceBook: jest.fn(),
      findById: jest.fn(),
      updateById: jest.fn(),
      findPage: jest.fn(),
      count: jest.fn(),
    };

    const svc = new PriceBookItemsService(db as never, priceBooksRepo as never, itemsRepo as never);

    await expect(
      svc.create({ tenantId: 't1', outletId: 'o1', dto: { priceBookId: 'pb1', itemId: 'i1', price: '9.99', currency: 'EUR' } }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(itemsRepo.upsertForPriceBook).not.toHaveBeenCalled();
  });
});
