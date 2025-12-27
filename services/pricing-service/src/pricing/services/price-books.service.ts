import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { DatabaseService } from '../../database/database.service.js';
import { PriceBookStatus } from '../../generated/prisma/index.js';

import type { CreatePriceBookDto } from '../dto/price-books.dto.js';
import { PriceBooksRepository } from '../repositories/price-books.repository.js';

function isUniqueConstraintError(e: unknown): boolean {
  const code = (e as { code?: unknown } | undefined)?.code;
  return code === 'P2002';
}

@Injectable()
export class PriceBooksService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'pricing-service' });

  constructor(
    private readonly db: DatabaseService,
    private readonly priceBooksRepo: PriceBooksRepository,
  ) {}

  async create(input: { tenantId: string; outletId: string; dto: CreatePriceBookDto }) {
    const correlationId = getCorrelationId();

    const created = await this.priceBooksRepo.create({
      tenantId: input.tenantId,
      outletId: input.outletId,
      channel: input.dto.channel,
      status: PriceBookStatus.INACTIVE,
    });

    this.logger.info('pricing.price_book.created', {
      correlationId,
      priceBookId: created.id,
      outletId: input.outletId,
      channel: created.channel,
    });

    return await this.getById({ tenantId: input.tenantId, outletId: input.outletId, id: created.id });
  }

  async list(input: { tenantId: string; outletId: string; page: number; pageSize: number }) {
    const skip = (input.page - 1) * input.pageSize;
    const take = input.pageSize;

    const [data, total] = await this.db.$transaction([
      this.priceBooksRepo.findPage({ tenantId: input.tenantId, outletId: input.outletId, skip, take }),
      this.priceBooksRepo.count({ tenantId: input.tenantId, outletId: input.outletId }),
    ]);

    return { data, page: input.page, pageSize: input.pageSize, total };
  }

  async getById(input: { tenantId: string; outletId: string; id: string }) {
    const priceBook = await this.priceBooksRepo.findById({ tenantId: input.tenantId, outletId: input.outletId, id: input.id });
    if (!priceBook) throw new NotFoundException('PriceBook not found');
    return priceBook;
  }

  async activate(input: { tenantId: string; outletId: string; id: string }) {
    const correlationId = getCorrelationId();

    const existing = await this.getById({ tenantId: input.tenantId, outletId: input.outletId, id: input.id });

    try {
      await this.db.$transaction(async (tx) => {
        await this.priceBooksRepo.deactivateOtherActiveForOutletChannel(
          {
            tenantId: input.tenantId,
            outletId: input.outletId,
            channel: existing.channel,
            excludeId: existing.id,
          },
          tx,
        );

        await this.priceBooksRepo.setStatusById({ id: existing.id, status: PriceBookStatus.ACTIVE }, tx);
      });
    } catch (e) {
      // DB also enforces via partial unique index; translate conflicts.
      if (isUniqueConstraintError(e)) throw new ConflictException('Another ACTIVE PriceBook already exists for this outlet+channel');
      throw e;
    }

    this.logger.info('pricing.price_book.activated', {
      correlationId,
      priceBookId: existing.id,
      outletId: input.outletId,
      channel: existing.channel,
    });

    return await this.getById({ tenantId: input.tenantId, outletId: input.outletId, id: existing.id });
  }

  async deactivate(input: { tenantId: string; outletId: string; id: string }) {
    const correlationId = getCorrelationId();

    const existing = await this.getById({ tenantId: input.tenantId, outletId: input.outletId, id: input.id });

    if (existing.status === PriceBookStatus.INACTIVE) {
      return existing;
    }

    await this.priceBooksRepo.setStatusById({ id: existing.id, status: PriceBookStatus.INACTIVE });

    this.logger.info('pricing.price_book.deactivated', {
      correlationId,
      priceBookId: existing.id,
      outletId: input.outletId,
      channel: existing.channel,
    });

    return await this.getById({ tenantId: input.tenantId, outletId: input.outletId, id: existing.id });
  }
}
