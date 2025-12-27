import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import {
  CatalogEntityType,
  CatalogMenuStatus,
  type Menu,
  type MenuItem,
  type MenuSection,
  type Translation,
} from '../../generated/prisma/index.js';
import { DatabaseService } from '../../database/database.service.js';

import type { CreateMenuDto, UpdateMenuDto } from '../dto/menus.dto.js';
import { ItemsRepository } from '../repositories/items.repository.js';
import { MenusRepository } from '../repositories/menus.repository.js';
import { TranslationsRepository } from '../repositories/translations.repository.js';

import { translationUpserts, toTranslationView } from './translations.util.js';

type MenuSnapshot = {
  menu: {
    id: string;
    version: number;
    status: CatalogMenuStatus;
    translations: ReturnType<typeof toTranslationView>;
    sections: Array<{
      id: string;
      sortOrder: number;
      translations: ReturnType<typeof toTranslationView>;
      items: Array<{
        id: string;
        sortOrder: number;
        item: {
          id: string;
          sku: string | null;
          type: string;
          status: string;
          translations: ReturnType<typeof toTranslationView>;
        };
      }>;
    }>;
  };
};

function uniqueOrThrow(values: string[], message: string): void {
  const set = new Set<string>();
  for (const v of values) {
    if (set.has(v)) throw new BadRequestException(message);
    set.add(v);
  }
}

function groupByEntityId(rows: Translation[]): Map<string, Translation[]> {
  const map = new Map<string, Translation[]>();
  for (const r of rows) {
    const arr = map.get(r.entityId) ?? [];
    arr.push(r);
    map.set(r.entityId, arr);
  }
  return map;
}

@Injectable()
export class MenusService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'catalog-service',
  });

  constructor(
    private readonly db: DatabaseService,
    private readonly itemsRepo: ItemsRepository,
    private readonly menusRepo: MenusRepository,
    private readonly translationsRepo: TranslationsRepository,
  ) {}

  private async validateActiveItems(input: {
    tenantId: string;
    outletId: string;
    itemIds: string[];
  }) {
    const uniqueItemIds = [...new Set(input.itemIds)];
    if (!uniqueItemIds.length) return;

    const count = await this.itemsRepo.countActiveByIds({
      tenantId: input.tenantId,
      outletId: input.outletId,
      ids: uniqueItemIds,
    });
    if (count !== uniqueItemIds.length)
      throw new BadRequestException('One or more menu items are invalid or inactive');
  }

  async create(input: { tenantId: string; outletId: string; dto: CreateMenuDto }) {
    const correlationId = getCorrelationId();

    const sections = input.dto.sections ?? [];
    uniqueOrThrow(
      sections.map((s) => String(s.sortOrder)),
      'Duplicate sortOrder in menu sections',
    );

    const itemIds = sections.flatMap((s) => s.items.map((it) => it.itemId));
    await this.validateActiveItems({ tenantId: input.tenantId, outletId: input.outletId, itemIds });

    const created = await this.db.$transaction(async (tx) => {
      const menu = await this.menusRepo.createDraft(
        { tenantId: input.tenantId, outletId: input.outletId },
        tx,
      );

      await this.translationsRepo.upsertMany(
        tx,
        translationUpserts({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MENU,
          entityId: menu.id,
          translations: input.dto.i18n.translations,
        }),
      );

      for (const section of sections) {
        const createdSection = await this.menusRepo.createSection(
          {
            tenantId: input.tenantId,
            outletId: input.outletId,
            menuId: menu.id,
            sortOrder: section.sortOrder,
          },
          tx,
        );

        await this.translationsRepo.upsertMany(
          tx,
          translationUpserts({
            tenantId: input.tenantId,
            outletId: input.outletId,
            entityType: CatalogEntityType.MENU_SECTION,
            entityId: createdSection.id,
            translations: section.i18n.translations,
          }),
        );

        uniqueOrThrow(
          section.items.map((it) => it.itemId),
          'Duplicate itemId in section items',
        );

        for (const it of section.items) {
          await this.menusRepo.createMenuItem(
            {
              tenantId: input.tenantId,
              outletId: input.outletId,
              menuSectionId: createdSection.id,
              itemId: it.itemId,
              sortOrder: it.sortOrder ?? 0,
            },
            tx,
          );
        }
      }

      return menu;
    });

    this.logger.info('catalog.menu.created', { correlationId, menuId: created.id });
    return await this.getDraftById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: created.id,
    });
  }

  async update(input: { tenantId: string; outletId: string; id: string; dto: UpdateMenuDto }) {
    const correlationId = getCorrelationId();

    const existing = await this.menusRepo.findById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!existing) throw new NotFoundException('Menu not found');
    if (existing.status !== CatalogMenuStatus.DRAFT)
      throw new ConflictException('Menu is not a draft');

    const sections = input.dto.sections;
    if (sections) {
      uniqueOrThrow(
        sections.map((s) => String(s.sortOrder)),
        'Duplicate sortOrder in menu sections',
      );

      const itemIds = sections.flatMap((s) => s.items.map((it) => it.itemId));
      await this.validateActiveItems({
        tenantId: input.tenantId,
        outletId: input.outletId,
        itemIds,
      });
    }

    await this.db.$transaction(async (tx) => {
      if (input.dto.i18n) {
        await this.translationsRepo.upsertMany(
          tx,
          translationUpserts({
            tenantId: input.tenantId,
            outletId: input.outletId,
            entityType: CatalogEntityType.MENU,
            entityId: existing.id,
            translations: input.dto.i18n.translations,
          }),
        );
      }

      if (sections) {
        // Replace all sections/items for simplicity (draft composition).
        await this.menusRepo.deleteSectionsByMenuId({ menuId: existing.id }, tx);

        for (const section of sections) {
          const createdSection = await this.menusRepo.createSection(
            {
              tenantId: input.tenantId,
              outletId: input.outletId,
              menuId: existing.id,
              sortOrder: section.sortOrder,
            },
            tx,
          );

          await this.translationsRepo.upsertMany(
            tx,
            translationUpserts({
              tenantId: input.tenantId,
              outletId: input.outletId,
              entityType: CatalogEntityType.MENU_SECTION,
              entityId: createdSection.id,
              translations: section.i18n.translations,
            }),
          );

          uniqueOrThrow(
            section.items.map((it) => it.itemId),
            'Duplicate itemId in section items',
          );

          for (const it of section.items) {
            await this.menusRepo.createMenuItem(
              {
                tenantId: input.tenantId,
                outletId: input.outletId,
                menuSectionId: createdSection.id,
                itemId: it.itemId,
                sortOrder: it.sortOrder ?? 0,
              },
              tx,
            );
          }
        }
      }

      await this.menusRepo.touchMenu({ id: existing.id }, tx);
    });

    this.logger.info('catalog.menu.updated', { correlationId, menuId: existing.id });
    return await this.getDraftById({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: existing.id,
    });
  }

  async getDraftById(input: { tenantId: string; outletId: string; id: string }) {
    const menu = await this.menusRepo.getDraftWithSectionsAndItems({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!menu) throw new NotFoundException('Menu not found');

    const sectionIds = menu.sections.map((s) => s.id);
    const itemIds = menu.sections.flatMap((s) => s.items.map((it) => it.itemId));

    const uniqueItemIds = [...new Set(itemIds)];

    const [items, menuTranslations, sectionTranslations, itemTranslations] =
      await this.db.$transaction([
        this.itemsRepo.findManyByIds({
          tenantId: input.tenantId,
          outletId: input.outletId,
          ids: uniqueItemIds,
        }),
        this.translationsRepo.findByEntityId({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MENU,
          entityId: menu.id,
        }),
        this.translationsRepo.findByEntityIds({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MENU_SECTION,
          entityIds: sectionIds,
        }),
        this.translationsRepo.findByEntityIds({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.ITEM,
          entityIds: uniqueItemIds,
        }),
      ]);

    const translations = [...menuTranslations, ...sectionTranslations, ...itemTranslations];

    const itemById = new Map(items.map((i) => [i.id, i]));

    const byEntity = groupByEntityId(translations);

    return {
      ...menu,
      translations: toTranslationView(byEntity.get(menu.id) ?? []),
      sections: menu.sections.map((s) => ({
        ...s,
        translations: toTranslationView(byEntity.get(s.id) ?? []),
        items: s.items.map((mi) => {
          const it = itemById.get(mi.itemId);
          if (!it) throw new NotFoundException('Menu references missing item');
          return {
            ...mi,
            item: {
              ...it,
              translations: toTranslationView(byEntity.get(it.id) ?? []),
            },
          };
        }),
      })),
    };
  }

  buildSnapshot(input: {
    menu: Menu;
    sections: Array<MenuSection & { items: MenuItem[] }>;
    items: Array<{ id: string; sku: string | null; type: string; status: string }>;
    translations: Translation[];
  }): MenuSnapshot {
    const byEntity = groupByEntityId(input.translations);
    const itemById = new Map(input.items.map((i) => [i.id, i]));

    return {
      menu: {
        id: input.menu.id,
        version: input.menu.version,
        status: input.menu.status,
        translations: toTranslationView(byEntity.get(input.menu.id) ?? []),
        sections: input.sections
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((s) => ({
            id: s.id,
            sortOrder: s.sortOrder,
            translations: toTranslationView(byEntity.get(s.id) ?? []),
            items: s.items
              .slice()
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((mi) => {
                const item = itemById.get(mi.itemId);
                if (!item) throw new BadRequestException('Menu references missing item');
                return {
                  id: mi.id,
                  sortOrder: mi.sortOrder,
                  item: {
                    id: item.id,
                    sku: item.sku,
                    type: item.type,
                    status: item.status,
                    translations: toTranslationView(byEntity.get(item.id) ?? []),
                  },
                };
              }),
          })),
      },
    };
  }

  async publish(input: { tenantId: string; outletId: string; id: string }) {
    const correlationId = getCorrelationId();

    const menu = await this.menusRepo.getDraftWithSectionsAndItems({
      tenantId: input.tenantId,
      outletId: input.outletId,
      id: input.id,
    });
    if (!menu) throw new NotFoundException('Menu not found');
    if (menu.status !== CatalogMenuStatus.DRAFT) throw new ConflictException('Menu is not a draft');

    const itemIds = menu.sections.flatMap((s) => s.items.map((it) => it.itemId));
    await this.validateActiveItems({ tenantId: input.tenantId, outletId: input.outletId, itemIds });

    const latest = await this.menusRepo.findLatestVersion({ menuId: menu.id });
    const publishVersion = latest ? latest.version + 1 : menu.version;

    const sectionIds = menu.sections.map((s) => s.id);
    const uniqueItemIds = [...new Set(itemIds)];

    const [items, menuTranslations, sectionTranslations, itemTranslations] =
      await this.db.$transaction([
        this.itemsRepo.findManyByIds({
          tenantId: input.tenantId,
          outletId: input.outletId,
          ids: uniqueItemIds,
        }),
        this.translationsRepo.findByEntityId({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MENU,
          entityId: menu.id,
        }),
        this.translationsRepo.findByEntityIds({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.MENU_SECTION,
          entityIds: sectionIds,
        }),
        this.translationsRepo.findByEntityIds({
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: CatalogEntityType.ITEM,
          entityIds: uniqueItemIds,
        }),
      ]);

    const translations = [...menuTranslations, ...sectionTranslations, ...itemTranslations];

    const snapshot = this.buildSnapshot({
      menu: { ...menu, version: publishVersion },
      sections: menu.sections,
      items,
      translations,
    });

    await this.db.$transaction(async (tx) => {
      await this.menusRepo.createMenuVersion(
        {
          tenantId: input.tenantId,
          outletId: input.outletId,
          menuId: menu.id,
          version: publishVersion,
          snapshot,
        },
        tx,
      );

      await this.menusRepo.updateStatusAndVersion(
        {
          id: menu.id,
          status: CatalogMenuStatus.ACTIVE,
          version: publishVersion,
        },
        tx,
      );
    });

    this.logger.info('catalog.menu.published', {
      correlationId,
      menuId: menu.id,
      version: publishVersion,
    });

    return { menuId: menu.id, version: publishVersion };
  }

  async getVersion(input: { tenantId: string; outletId: string; id: string; version: number }) {
    const row = await this.menusRepo.findVersionByMenuIdAndVersion({
      tenantId: input.tenantId,
      outletId: input.outletId,
      menuId: input.id,
      version: input.version,
    });
    if (!row) throw new NotFoundException('Menu version not found');
    return row;
  }
}
