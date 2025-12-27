import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { PriceBookStatus, type PricingChannel } from '../../generated/prisma/index.js';

import type { PricingDbClient } from './pricing-db-client.js';

@Injectable()
export class PriceBooksRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: PricingDbClient): PricingDbClient {
    return tx ?? this.db;
  }

  create(
    input: {
      tenantId: string;
      outletId: string;
      channel: PricingChannel;
      status?: PriceBookStatus;
    },
    tx?: PricingDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.priceBook.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        channel: input.channel,
        status: input.status ?? PriceBookStatus.INACTIVE,
      },
    });
  }

  findById(input: { tenantId: string; outletId: string; id: string }, tx?: PricingDbClient) {
    const prisma = this.client(tx);
    return prisma.priceBook.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  findPage(input: { tenantId: string; outletId: string; skip: number; take: number }) {
    return this.db.priceBook.findMany({
      where: { tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { updatedAt: 'desc' },
      skip: input.skip,
      take: input.take,
    });
  }

  count(input: { tenantId: string; outletId: string }) {
    return this.db.priceBook.count({
      where: { tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  findActiveByOutletAndChannel(
    input: { tenantId: string; outletId: string; channel: PricingChannel },
    tx?: PricingDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.priceBook.findFirst({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        channel: input.channel,
        status: PriceBookStatus.ACTIVE,
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  setStatusById(input: { id: string; status: PriceBookStatus }, tx?: PricingDbClient) {
    const prisma = this.client(tx);
    return prisma.priceBook.update({ where: { id: input.id }, data: { status: input.status } });
  }

  deactivateOtherActiveForOutletChannel(
    input: { tenantId: string; outletId: string; channel: PricingChannel; excludeId: string },
    tx?: PricingDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.priceBook.updateMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        channel: input.channel,
        status: PriceBookStatus.ACTIVE,
        NOT: { id: input.excludeId },
      },
      data: { status: PriceBookStatus.INACTIVE },
    });
  }
}
