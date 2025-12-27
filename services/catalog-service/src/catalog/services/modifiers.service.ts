import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { CatalogEntityType } from '../../generated/prisma/index.js';
import { DatabaseService } from '../../database/database.service.js';

import type { CreateModifierDto, UpdateModifierDto } from '../dto/modifiers.dto.js';
import { ModifierGroupsRepository } from '../repositories/modifier-groups.repository.js';
import { ModifiersRepository } from '../repositories/modifiers.repository.js';
import { TranslationsRepository } from '../repositories/translations.repository.js';

import { translationUpserts, toTranslationView } from './translations.util.js';

@Injectable()
export class ModifiersService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'catalog-service',
  });

  constructor(
    private readonly db: DatabaseService,
    private readonly groupsRepo: ModifierGroupsRepository,
    private readonly modifiersRepo: ModifiersRepository,
    private readonly translationsRepo: TranslationsRepository,
  ) {}

  async create(input: { tenantId: string; outletId: string; dto: CreateModifierDto }) {
    const correlationId = getCorrelationId();

    const group = await this.groupsRepo.existsById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.dto.modifierGroupId,
    });
    if (!group) throw new BadRequestException('modifierGroupId not found');

    const created = await this.db.$transaction(async (tx) => {
      const modifier = await this.modifiersRepo.create(
        {
          tenantId: input.tenantId,
          outletId: input.outletId,
          modifierGroupId: input.dto.modifierGroupId,
        },
        tx,
      );

      await this.translationsRepo.upsertMany(
        tx,
        translationUpserts({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MODIFIER,
          entityId: modifier.id,
          translations: input.dto.i18n.translations,
        }),
      );

      return modifier;
    });

    this.logger.info('catalog.modifier.created', { correlationId, modifierId: created.id });
    return await this.getById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: created.id,
    });
  }

  async list(input: { tenantId: string; outletId: string; page: number; pageSize: number }) {
    const skip = (input.page - 1) * input.pageSize;
    const take = input.pageSize;

    const [mods, total] = await this.db.$transaction([
      this.modifiersRepo.findPage({
        tenantId: input.tenantId,
        outletId: input.outletId,
        skip,
        take,
      }),
      this.modifiersRepo.count({ tenantId: input.tenantId, outletId: input.outletId }),
    ]);

    const translations = await this.translationsRepo.findByEntityIds({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.MODIFIER,
      entityIds: mods.map((m) => m.id),
    });

    const byEntity = new Map<string, typeof translations>();
    for (const t of translations) {
      const arr = byEntity.get(t.entityId) ?? [];
      arr.push(t);
      byEntity.set(t.entityId, arr);
    }

    return {
      data: mods.map((m) => ({ ...m, translations: toTranslationView(byEntity.get(m.id) ?? []) })),
      page: input.page,
      pageSize: input.pageSize,
      total,
    };
  }

  async getById(input: { tenantId: string; outletId: string; id: string }) {
    const modifier = await this.modifiersRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!modifier) throw new NotFoundException('Modifier not found');

    const translations = await this.translationsRepo.findByEntityId({
      tenantId: input.tenantId,
      outletId: input.outletId,
      entityType: CatalogEntityType.MODIFIER,
      entityId: modifier.id,
    });

    return { ...modifier, translations: toTranslationView(translations) };
  }

  async update(input: { tenantId: string; outletId: string; id: string; dto: UpdateModifierDto }) {
    const correlationId = getCorrelationId();

    const existing = await this.modifiersRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!existing) throw new NotFoundException('Modifier not found');

    await this.db.$transaction(async (tx) => {
      await this.translationsRepo.upsertMany(
        tx,
        translationUpserts({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MODIFIER,
          entityId: existing.id,
          translations: input.dto.i18n.translations,
        }),
      );
    });

    this.logger.info('catalog.modifier.updated', { correlationId, modifierId: existing.id });
    return await this.getById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: existing.id,
    });
  }
}
