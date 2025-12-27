import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { CatalogEntityType, CatalogSelectionType } from '../../generated/prisma/index.js';
import { DatabaseService } from '../../database/database.service.js';

import type { CreateModifierGroupDto, UpdateModifierGroupDto } from '../dto/modifier-groups.dto.js';
import { ModifierGroupsRepository } from '../repositories/modifier-groups.repository.js';
import { TranslationsRepository } from '../repositories/translations.repository.js';

import { translationUpserts, toTranslationView } from './translations.util.js';

function validateConstraints(input: {
  selectionType: CatalogSelectionType;
  min: number;
  max: number;
}) {
  if (input.max < input.min) throw new BadRequestException('max must be >= min');

  if (input.selectionType === CatalogSelectionType.SINGLE) {
    if (input.min !== 1 || input.max !== 1) {
      throw new BadRequestException('SINGLE selectionType requires min=1 and max=1');
    }
  }
}

@Injectable()
export class ModifierGroupsService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'catalog-service',
  });

  constructor(
    private readonly db: DatabaseService,
    private readonly groupsRepo: ModifierGroupsRepository,
    private readonly translationsRepo: TranslationsRepository,
  ) {}

  async create(input: { tenantId: string; outletId: string; dto: CreateModifierGroupDto }) {
    const correlationId = getCorrelationId();
    validateConstraints({
      selectionType: input.dto.selectionType,
      min: input.dto.min,
      max: input.dto.max,
    });

    const created = await this.db.$transaction(async (tx) => {
      const group = await this.groupsRepo.create(
        {
          tenantId: input.tenantId,
          outletId: input.outletId,
          selectionType: input.dto.selectionType,
          min: input.dto.min,
          max: input.dto.max,
        },
        tx,
      );

      await this.translationsRepo.upsertMany(
        tx,
        translationUpserts({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MODIFIER_GROUP,
          entityId: group.id,
          translations: input.dto.i18n.translations,
        }),
      );

      return group;
    });

    this.logger.info('catalog.modifier_group.created', {
      correlationId,
      modifierGroupId: created.id,
    });
    return await this.getById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: created.id,
    });
  }

  async list(input: { tenantId: string; outletId: string; page: number; pageSize: number }) {
    const skip = (input.page - 1) * input.pageSize;
    const take = input.pageSize;

    const [groups, total] = await this.db.$transaction([
      this.groupsRepo.findPage({ tenantId: input.tenantId, outletId: input.outletId, skip, take }),
      this.groupsRepo.count({ tenantId: input.tenantId, outletId: input.outletId }),
    ]);

    const translations = await this.translationsRepo.findByEntityIds({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.MODIFIER_GROUP,
      entityIds: groups.map((g) => g.id),
    });

    const byEntity = new Map<string, typeof translations>();
    for (const t of translations) {
      const arr = byEntity.get(t.entityId) ?? [];
      arr.push(t);
      byEntity.set(t.entityId, arr);
    }

    return {
      data: groups.map((g) => ({
        ...g,
        translations: toTranslationView(byEntity.get(g.id) ?? []),
      })),
      page: input.page,
      pageSize: input.pageSize,
      total,
    };
  }

  async getById(input: { tenantId: string; outletId: string; id: string }) {
    const group = await this.groupsRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!group) throw new NotFoundException('Modifier group not found');

    const translations = await this.translationsRepo.findByEntityId({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.MODIFIER_GROUP,
      entityId: group.id,
    });

    return { ...group, translations: toTranslationView(translations) };
  }

  async update(input: {
    tenantId: string;
    outletId: string;
    id: string;
    dto: UpdateModifierGroupDto;
  }) {
    const correlationId = getCorrelationId();

    const existing = await this.groupsRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!existing) throw new NotFoundException('Modifier group not found');

    const selectionType = input.dto.selectionType ?? existing.selectionType;
    const min = input.dto.min ?? existing.min;
    const max = input.dto.max ?? existing.max;
    validateConstraints({ selectionType, min, max });

    await this.db.$transaction(async (tx) => {
      await this.groupsRepo.updateById(
        {
          tenantId: input.tenantId,
          outletId: input.outletId,
          id: existing.id,
          ...(input.dto.selectionType !== undefined
            ? { selectionType: input.dto.selectionType }
            : {}),
          ...(input.dto.min !== undefined ? { min: input.dto.min } : {}),
          ...(input.dto.max !== undefined ? { max: input.dto.max } : {}),
        },
        tx,
      );

      if (input.dto.i18n) {
        await this.translationsRepo.upsertMany(
          tx,
          translationUpserts({
            tenantId: input.tenantId,
            outletId: input.outletId,
            entityType: CatalogEntityType.MODIFIER_GROUP,
            entityId: existing.id,
            translations: input.dto.i18n.translations,
          }),
        );
      }
    });

    this.logger.info('catalog.modifier_group.updated', {
      correlationId,
      modifierGroupId: existing.id,
    });
    return await this.getById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: existing.id,
    });
  }
}
