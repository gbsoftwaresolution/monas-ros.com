import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { CatalogEntityType, CatalogItemStatus } from '../../generated/prisma/index.js';
import { DatabaseService } from '../../database/database.service.js';

import type { CreateItemDto, UpdateItemDto } from '../dto/items.dto.js';
import { ItemsRepository } from '../repositories/items.repository.js';
import { TranslationsRepository } from '../repositories/translations.repository.js';

import { translationUpserts, toTranslationView } from './translations.util.js';

@Injectable()
export class ItemsService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'catalog-service',
  });

  constructor(
    private readonly db: DatabaseService,
    private readonly itemsRepo: ItemsRepository,
    private readonly translationsRepo: TranslationsRepository,
  ) {}

  async create(input: { tenantId: string; outletId: string; dto: CreateItemDto }) {
    const correlationId = getCorrelationId();

    try {
      const created = await this.db.$transaction(async (tx) => {
        const item = await this.itemsRepo.create(
          {
            tenantId: input.tenantId,
            outletId: input.outletId,
            sku: input.dto.sku ?? null,
            type: input.dto.type,
          },
          tx,
        );

        await this.translationsRepo.upsertMany(
          tx,
          translationUpserts({
            tenantId: input.tenantId,
            outletId: input.outletId,
            entityType: CatalogEntityType.ITEM,
            entityId: item.id,
            translations: input.dto.i18n.translations,
          }),
        );

        return item;
      });

      this.logger.info('catalog.item.created', { correlationId, itemId: created.id });
      return await this.getById({
        tenantId: input.tenantId,
        outletId: input.outletId,
        id: created.id,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.toLowerCase().includes('unique') && msg.toLowerCase().includes('sku')) {
        throw new ConflictException('SKU already exists');
      }
      throw e;
    }
  }

  async list(input: { tenantId: string; outletId: string; page: number; pageSize: number }) {
    const skip = (input.page - 1) * input.pageSize;
    const take = input.pageSize;

    const [items, total] = await this.db.$transaction([
      this.itemsRepo.findActivePage({
        tenantId: input.tenantId,
        outletId: input.outletId,
        skip,
        take,
      }),
      this.itemsRepo.countActive({ tenantId: input.tenantId, outletId: input.outletId }),
    ]);

    const translations = await this.translationsRepo.findByEntityIds({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.ITEM,
      entityIds: items.map((i) => i.id),
    });

    const byEntity = new Map<string, typeof translations>();
    for (const t of translations) {
      const arr = byEntity.get(t.entityId) ?? [];
      arr.push(t);
      byEntity.set(t.entityId, arr);
    }

    return {
      data: items.map((i) => ({
        ...i,
        translations: toTranslationView(byEntity.get(i.id) ?? []),
      })),
      page: input.page,
      pageSize: input.pageSize,
      total,
    };
  }

  async getById(input: { tenantId: string; outletId: string; id: string }) {
    const item = await this.itemsRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!item) throw new NotFoundException('Item not found');

    const translations = await this.translationsRepo.findByEntityId({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.ITEM,
      entityId: item.id,
    });

    return { ...item, translations: toTranslationView(translations) };
  }

  async update(input: { tenantId: string; outletId: string; id: string; dto: UpdateItemDto }) {
    const correlationId = getCorrelationId();

    const existing = await this.itemsRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!existing) throw new NotFoundException('Item not found');

    if (existing.status === CatalogItemStatus.ARCHIVED) {
      throw new ConflictException('Cannot update archived item');
    }

    try {
      await this.db.$transaction(async (tx) => {
        await this.itemsRepo.updateById(
          {
            tenantId: input.tenantId,
            outletId: input.outletId,
            id: existing.id,
            ...(input.dto.sku !== undefined ? { sku: input.dto.sku } : {}),
            ...(input.dto.type !== undefined ? { type: input.dto.type } : {}),
          },
          tx,
        );

        if (input.dto.i18n) {
          await this.translationsRepo.upsertMany(
            tx,
            translationUpserts({
              tenantId: input.tenantId,
              outletId: input.outletId,
              entityType: CatalogEntityType.ITEM,
              entityId: existing.id,
              translations: input.dto.i18n.translations,
            }),
          );
        }
      });

      this.logger.info('catalog.item.updated', { correlationId, itemId: existing.id });
      return await this.getById({
        tenantId: input.tenantId,
        outletId: input.outletId,
        id: existing.id,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.toLowerCase().includes('unique') && msg.toLowerCase().includes('sku')) {
        throw new ConflictException('SKU already exists');
      }
      throw e;
    }
  }

  async archive(input: { tenantId: string; outletId: string; id: string }) {
    const correlationId = getCorrelationId();

    const existing = await this.itemsRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!existing) throw new NotFoundException('Item not found');

    if (existing.status === CatalogItemStatus.ARCHIVED) {
      return await this.getById({
        tenantId: input.tenantId,
        outletId: input.outletId,
        id: existing.id,
      });
    }

    await this.itemsRepo.archiveById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: existing.id,
    });

    this.logger.info('catalog.item.archived', { correlationId, itemId: existing.id });
    return await this.getById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: existing.id,
    });
  }
}
