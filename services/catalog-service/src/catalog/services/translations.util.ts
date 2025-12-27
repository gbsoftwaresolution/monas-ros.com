import { BadRequestException } from '@nestjs/common';

import {
  CatalogLocale,
  CatalogTranslationField,
  type CatalogEntityType,
  type Translation,
} from '../../generated/prisma/index.js';

import type { TranslationInputDto } from '../dto/translations.dto.js';

type TranslationView = { locale: CatalogLocale; name: string; description?: string };

export function normalizeTranslations(input: TranslationInputDto[]): TranslationInputDto[] {
  const seen = new Set<string>();
  for (const t of input) {
    const key = String(t.locale);
    if (seen.has(key)) throw new BadRequestException('Duplicate locale in translations');
    seen.add(key);
  }
  return input;
}

export function toTranslationView(rows: Translation[]): TranslationView[] {
  const map = new Map<CatalogLocale, { name?: string; description?: string }>();

  for (const r of rows) {
    const current = map.get(r.locale) ?? {};
    if (r.field === CatalogTranslationField.NAME) current.name = r.value;
    if (r.field === CatalogTranslationField.DESCRIPTION) current.description = r.value;
    map.set(r.locale, current);
  }

  const out: TranslationView[] = [];
  for (const [locale, v] of map.entries()) {
    if (typeof v.name === 'string' && v.name.length) {
      out.push({ locale, name: v.name, ...(v.description ? { description: v.description } : {}) });
    }
  }

  return out;
}

export function translationUpserts(input: {
  tenantId: string;
  outletId: string;
  entityType: CatalogEntityType;
  entityId: string;
  translations: TranslationInputDto[];
}): Array<{
  where: {
    tenantId_outletId_entityType_entityId_locale_field: {
      tenantId: string;
      outletId: string;
      entityType: CatalogEntityType;
      entityId: string;
      locale: CatalogLocale;
      field: CatalogTranslationField;
    };
  };
  create: {
    tenantId: string;
    outletId: string;
    entityType: CatalogEntityType;
    entityId: string;
    locale: CatalogLocale;
    field: CatalogTranslationField;
    value: string;
  };
  update: { value: string };
}> {
  const upserts: Array<{
    where: {
      tenantId_outletId_entityType_entityId_locale_field: {
        tenantId: string;
        outletId: string;
        entityType: CatalogEntityType;
        entityId: string;
        locale: CatalogLocale;
        field: CatalogTranslationField;
      };
    };
    create: {
      tenantId: string;
      outletId: string;
      entityType: CatalogEntityType;
      entityId: string;
      locale: CatalogLocale;
      field: CatalogTranslationField;
      value: string;
    };
    update: { value: string };
  }> = [];

  for (const t of normalizeTranslations(input.translations)) {
    upserts.push({
      where: {
        tenantId_outletId_entityType_entityId_locale_field: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: input.entityType,
          entityId: input.entityId,
          locale: t.locale,
          field: CatalogTranslationField.NAME,
        },
      },
      create: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        entityType: input.entityType,
        entityId: input.entityId,
        locale: t.locale,
        field: CatalogTranslationField.NAME,
        value: t.name,
      },
      update: { value: t.name },
    });

    if (t.description !== undefined) {
      upserts.push({
        where: {
          tenantId_outletId_entityType_entityId_locale_field: {
            tenantId: input.tenantId,
            outletId: input.outletId,
            entityType: input.entityType,
            entityId: input.entityId,
            locale: t.locale,
            field: CatalogTranslationField.DESCRIPTION,
          },
        },
        create: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          entityType: input.entityType,
          entityId: input.entityId,
          locale: t.locale,
          field: CatalogTranslationField.DESCRIPTION,
          value: t.description,
        },
        update: { value: t.description },
      });
    }
  }

  return upserts;
}
