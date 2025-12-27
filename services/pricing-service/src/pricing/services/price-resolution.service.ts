import { Injectable, NotFoundException } from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import type { PricingChannel } from '../../generated/prisma/index.js';

import { PriceBookItemsRepository } from '../repositories/price-book-items.repository.js';
import { PriceBooksRepository } from '../repositories/price-books.repository.js';

@Injectable()
export class PriceResolutionService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'pricing-service' });

  constructor(
    private readonly priceBooksRepo: PriceBooksRepository,
    private readonly itemsRepo: PriceBookItemsRepository,
  ) {}

  async resolveOne(input: { tenantId: string; outletId: string; channel: PricingChannel; itemId: string }) {
    const correlationId = getCorrelationId();

    const priceBook = await this.priceBooksRepo.findActiveByOutletAndChannel({
      tenantId: input.tenantId,
      outletId: input.outletId,
      channel: input.channel,
    });

    if (!priceBook) {
      throw new NotFoundException('Active PriceBook not found');
    }

    const item = await this.itemsRepo.findByPriceBookIdAndItemId({ priceBookId: priceBook.id, itemId: input.itemId });
    if (!item) throw new NotFoundException('Price not found');

    this.logger.debug('pricing.price_resolved', {
      correlationId,
      outletId: input.outletId,
      channel: input.channel,
      itemId: input.itemId,
      priceBookId: priceBook.id,
    });

    return {
      priceBookId: priceBook.id,
      outletId: input.outletId,
      channel: input.channel,
      itemId: item.itemId,
      price: item.price,
      currency: item.currency,
    };
  }

  async resolveBatch(input: { tenantId: string; outletId: string; channel: PricingChannel; itemIds: string[] }) {
    const correlationId = getCorrelationId();

    const priceBook = await this.priceBooksRepo.findActiveByOutletAndChannel({
      tenantId: input.tenantId,
      outletId: input.outletId,
      channel: input.channel,
    });

    if (!priceBook) {
      throw new NotFoundException('Active PriceBook not found');
    }

    const uniqueItemIds = Array.from(new Set(input.itemIds));
    const rows = await this.itemsRepo.findManyByPriceBookIdAndItemIds({ priceBookId: priceBook.id, itemIds: uniqueItemIds });

    const byItemId = new Map(rows.map((r) => [r.itemId, r] as const));
    const missing: string[] = [];
    const data = uniqueItemIds
      .map((itemId) => {
        const r = byItemId.get(itemId);
        if (!r) {
          missing.push(itemId);
          return undefined;
        }
        return { itemId: r.itemId, price: r.price, currency: r.currency };
      })
      .filter((v): v is NonNullable<typeof v> => Boolean(v));

    this.logger.debug('pricing.price_resolved_batch', {
      correlationId,
      outletId: input.outletId,
      channel: input.channel,
      priceBookId: priceBook.id,
      requestedCount: input.itemIds.length,
      uniqueCount: uniqueItemIds.length,
      foundCount: data.length,
      missingCount: missing.length,
    });

    return {
      priceBookId: priceBook.id,
      outletId: input.outletId,
      channel: input.channel,
      data,
      missing,
    };
  }
}
