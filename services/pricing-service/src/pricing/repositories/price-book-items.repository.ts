import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { PriceBookStatus, type PricingChannel } from '../../generated/prisma/index.js';

import type { PricingDbClient } from './pricing-db-client.js';

@Injectable()
export class PriceBookItemsRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: PricingDbClient): PricingDbClient {
    return tx ?? this.db;
  }

  upsertForPriceBook(
    input: {
      priceBookId: string;
      itemId: string;
      price: unknown;
      currency: string;
    },
    tx?: PricingDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.upsert({
      where: { priceBookId_itemId: { priceBookId: input.priceBookId, itemId: input.itemId } },
      create: {
        priceBookId: input.priceBookId,
        itemId: input.itemId,
        price: input.price as never,
        currency: input.currency,
      },
      update: {
        price: input.price as never,
        currency: input.currency,
      },
    });
  }

  findByPriceBookIdAndItemId(input: { priceBookId: string; itemId: string }, tx?: PricingDbClient) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.findFirst({
      where: { priceBookId: input.priceBookId, itemId: input.itemId },
    });
  }

  findManyByPriceBookIdAndItemIds(
    input: { priceBookId: string; itemIds: string[] },
    tx?: PricingDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.findMany({
      where: { priceBookId: input.priceBookId, itemId: { in: input.itemIds } },
    });
  }

  findById(input: { id: string }, tx?: PricingDbClient) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.findUnique({ where: { id: input.id } });
  }

  findPage(
    input: { priceBookId: string; itemId?: string; skip: number; take: number },
    tx?: PricingDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.findMany({
      where: {
        priceBookId: input.priceBookId,
        ...(input.itemId ? { itemId: input.itemId } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      skip: input.skip,
      take: input.take,
    });
  }

  count(input: { priceBookId: string; itemId?: string }, tx?: PricingDbClient) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.count({
      where: {
        priceBookId: input.priceBookId,
        ...(input.itemId ? { itemId: input.itemId } : {}),
      },
    });
  }

  findAnyCurrencyInPriceBook(input: { priceBookId: string }, tx?: PricingDbClient) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.findFirst({
      where: { priceBookId: input.priceBookId },
      select: { currency: true },
    });
  }

  updateById(input: { id: string; price?: unknown; currency?: string }, tx?: PricingDbClient) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.update({
      where: { id: input.id },
      data: {
        ...(input.price !== undefined ? { price: input.price as never } : {}),
        ...(input.currency !== undefined ? { currency: input.currency } : {}),
      },
    });
  }

  findActivePriceForItem(
    input: { tenantId: string; outletId: string; channel: PricingChannel; itemId: string },
    tx?: PricingDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.priceBookItem.findFirst({
      where: {
        itemId: input.itemId,
        priceBook: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          channel: input.channel,
          status: PriceBookStatus.ACTIVE,
        },
      },
    });
  }
}
