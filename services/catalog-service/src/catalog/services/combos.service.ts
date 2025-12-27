import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { CatalogComboStatus, CatalogEntityType } from '../../generated/prisma/index.js';
import { DatabaseService } from '../../database/database.service.js';

import type { CreateComboDto, UpdateComboDto } from '../dto/combos.dto.js';
import { CombosRepository } from '../repositories/combos.repository.js';
import { ItemsRepository } from '../repositories/items.repository.js';
import { TranslationsRepository } from '../repositories/translations.repository.js';

import { translationUpserts, toTranslationView } from './translations.util.js';

function validateComboItems(items: Array<{ itemId: string; qty: number; sortOrder?: number }>) {
  const seen = new Set<string>();
  for (const it of items) {
    if (seen.has(it.itemId)) throw new BadRequestException('Duplicate itemId in combo items');
    seen.add(it.itemId);
  }
}

@Injectable()
export class CombosService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'catalog-service',
  });

  constructor(
    private readonly db: DatabaseService,
    private readonly itemsRepo: ItemsRepository,
    private readonly combosRepo: CombosRepository,
    private readonly translationsRepo: TranslationsRepository,
  ) {}

  async create(input: { tenantId: string; outletId: string; dto: CreateComboDto }) {
    const correlationId = getCorrelationId();

    const items = input.dto.items;
    if (items?.length) validateComboItems(items);

    if (items?.length) {
      const count = await this.itemsRepo.countByIds({
        tenantId: input.tenantId,
        outletId: input.outletId,
        ids: items.map((i) => i.itemId),
      });
      if (count !== items.length)
        throw new BadRequestException('One or more combo itemIds are invalid');
    }

    const created = await this.db.$transaction(async (tx) => {
      const combo = await this.combosRepo.create(
        {
          tenantId: input.tenantId,
          outletId: input.outletId,
          status: input.dto.status ?? CatalogComboStatus.ACTIVE,
          ...(items?.length
            ? {
                items: items.map((it) => ({
                  itemId: it.itemId,
                  qty: it.qty,
                  sortOrder: it.sortOrder ?? 0,
                })),
              }
            : {}),
        },
        tx,
      );

      await this.translationsRepo.upsertMany(
        tx,
        translationUpserts({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.COMBO,
          entityId: combo.id,
          translations: input.dto.i18n.translations,
        }),
      );

      return combo;
    });

    this.logger.info('catalog.combo.created', { correlationId, comboId: created.id });
    return await this.getById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: created.id,
    });
  }

  async list(input: { tenantId: string; outletId: string; page: number; pageSize: number }) {
    const skip = (input.page - 1) * input.pageSize;
    const take = input.pageSize;

    const [combos, total] = await this.db.$transaction([
      this.combosRepo.findPage({ tenantId: input.tenantId, outletId: input.outletId, skip, take }),
      this.combosRepo.count({ tenantId: input.tenantId, outletId: input.outletId }),
    ]);

    const translations = await this.translationsRepo.findByEntityIds({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.COMBO,
      entityIds: combos.map((c) => c.id),
    });

    const byEntity = new Map<string, typeof translations>();
    for (const t of translations) {
      const arr = byEntity.get(t.entityId) ?? [];
      arr.push(t);
      byEntity.set(t.entityId, arr);
    }

    return {
      data: combos.map((c) => ({
        ...c,
        translations: toTranslationView(byEntity.get(c.id) ?? []),
      })),
      page: input.page,
      pageSize: input.pageSize,
      total,
    };
  }

  async getById(input: { tenantId: string; outletId: string; id: string }) {
    const combo = await this.combosRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!combo) throw new NotFoundException('Combo not found');

    const translations = await this.translationsRepo.findByEntityId({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.COMBO,
      entityId: combo.id,
    });

    return { ...combo, translations: toTranslationView(translations) };
  }

  async update(input: { tenantId: string; outletId: string; id: string; dto: UpdateComboDto }) {
    const correlationId = getCorrelationId();

    const existing = await this.combosRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!existing) throw new NotFoundException('Combo not found');

    const items = input.dto.items;
    if (items?.length) validateComboItems(items);

    await this.db.$transaction(async (tx) => {
      if (items?.length) {
        const count = await this.itemsRepo.countByIds({
          tenantId: input.tenantId,
          outletId: input.outletId,
          ids: items.map((i) => i.itemId),
        });
        if (count !== items.length)
          throw new BadRequestException('One or more combo itemIds are invalid');
      }

      await this.combosRepo.updateById(
        {
          tenantId: input.tenantId,
          outletId: input.outletId,
          id: existing.id,
          ...(input.dto.status !== undefined ? { status: input.dto.status } : {}),
          ...(items
            ? {
                items: items.map((it) => ({
                  itemId: it.itemId,
                  qty: it.qty,
                  sortOrder: it.sortOrder ?? 0,
                })),
              }
            : {}),
        },
        tx,
      );

      if (input.dto.i18n) {
        await this.translationsRepo.upsertMany(
          tx,
          translationUpserts({
            tenantId: input.tenantId,
            outletId: input.outletId,
            entityType: CatalogEntityType.COMBO,
            entityId: existing.id,
            translations: input.dto.i18n.translations,
          }),
        );
      }
    });

    this.logger.info('catalog.combo.updated', { correlationId, comboId: existing.id });
    return await this.getById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: existing.id,
    });
  }
}
