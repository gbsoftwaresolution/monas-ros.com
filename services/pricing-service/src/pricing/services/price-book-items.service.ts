import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { DatabaseService } from '../../database/database.service.js';

import type {
  CreatePriceBookItemDto,
  ListPriceBookItemsQueryDto,
  UpdatePriceBookItemDto,
} from '../dto/price-book-items.dto.js';
import { PriceBookItemsRepository } from '../repositories/price-book-items.repository.js';
import { PriceBooksRepository } from '../repositories/price-books.repository.js';

function isUniqueConstraintError(e: unknown): boolean {
  const code = (e as { code?: unknown } | undefined)?.code;
  return code === 'P2002';
}

@Injectable()
export class PriceBookItemsService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'pricing-service',
  });

  constructor(
    private readonly db: DatabaseService,
    private readonly priceBooksRepo: PriceBooksRepository,
    private readonly itemsRepo: PriceBookItemsRepository,
  ) {}

  async create(input: { tenantId: string; outletId: string; dto: CreatePriceBookItemDto }) {
    const correlationId = getCorrelationId();

    const priceBook = await this.priceBooksRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.dto.priceBookId,
    });
    if (!priceBook) throw new NotFoundException('PriceBook not found');

    try {
      const created = await this.db.$transaction(async (tx) => {
        const existingCurrency = await this.itemsRepo.findAnyCurrencyInPriceBook(
          { priceBookId: priceBook.id },
          tx,
        );
        if (existingCurrency && existingCurrency.currency !== input.dto.currency) {
          throw new ConflictException('Currency must be consistent within a PriceBook');
        }

        return await this.itemsRepo.upsertForPriceBook(
          {
            priceBookId: priceBook.id,
            itemId: input.dto.itemId,
            price: input.dto.price,
            currency: input.dto.currency,
          },
          tx,
        );
      });

      this.logger.info('pricing.price_book_item.created', {
        correlationId,
        priceBookId: priceBook.id,
        priceBookItemId: created.id,
        itemId: created.itemId,
      });

      return created;
    } catch (e) {
      if (e instanceof ConflictException) throw e;
      if (isUniqueConstraintError(e))
        throw new ConflictException('Item already exists in this PriceBook');
      throw e;
    }
  }

  async list(input: { tenantId: string; outletId: string; query: ListPriceBookItemsQueryDto }) {
    // PriceBook existence + scope check
    const priceBook = await this.priceBooksRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.query.priceBookId,
    });
    if (!priceBook) throw new NotFoundException('PriceBook not found');

    const skip = (input.query.page - 1) * input.query.pageSize;
    const take = input.query.pageSize;

    const [data, total] = await this.db.$transaction([
      this.itemsRepo.findPage({
        priceBookId: priceBook.id,
        ...(input.query.itemId ? { itemId: input.query.itemId } : {}),
        skip,
        take,
      }),
      this.itemsRepo.count({
        priceBookId: priceBook.id,
        ...(input.query.itemId ? { itemId: input.query.itemId } : {}),
      }),
    ]);

    return { data, page: input.query.page, pageSize: input.query.pageSize, total };
  }

  async update(input: {
    tenantId: string;
    outletId: string;
    id: string;
    dto: UpdatePriceBookItemDto;
  }) {
    const correlationId = getCorrelationId();

    const existing = await this.itemsRepo.findById({ id: input.id });
    if (!existing) throw new NotFoundException('PriceBookItem not found');

    const priceBook = await this.priceBooksRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: existing.priceBookId,
    });
    if (!priceBook) throw new NotFoundException('PriceBook not found');

    const updated = await this.db.$transaction(async (tx) => {
      if (input.dto.currency !== undefined) {
        const anyCurrency = await this.itemsRepo.findAnyCurrencyInPriceBook(
          { priceBookId: existing.priceBookId },
          tx,
        );
        if (anyCurrency && anyCurrency.currency !== input.dto.currency) {
          throw new ConflictException('Currency must be consistent within a PriceBook');
        }
      }

      return await this.itemsRepo.updateById(
        {
          id: existing.id,
          ...(input.dto.price !== undefined ? { price: input.dto.price } : {}),
          ...(input.dto.currency !== undefined ? { currency: input.dto.currency } : {}),
        },
        tx,
      );
    });

    this.logger.info('pricing.price_book_item.updated', {
      correlationId,
      priceBookId: priceBook.id,
      priceBookItemId: updated.id,
      itemId: updated.itemId,
    });

    return updated;
  }
}
