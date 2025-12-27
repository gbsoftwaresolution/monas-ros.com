import request from 'supertest';
import { Test } from '@nestjs/testing';
import { SignJWT } from 'jose';

import { AppModule } from '../src/app.module.js';
import { DatabaseService } from '../src/database/database.service.js';

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET ?? 'test-secret';
  return new TextEncoder().encode(secret);
}

async function makeToken(input: {
  userId: string;
  tenantId?: string;
  outletIds?: string[];
  permissions?: string[];
}) {
  return await new SignJWT({
    tenantId: input.tenantId,
    outletIds: input.outletIds,
    permissions: input.permissions,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.userId)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secretKey());
}

function makeFakeDb() {
  const now = new Date('2025-12-27T00:00:00.000Z');
  let idSeq = 1;
  const nextId = () => `id_${idSeq++}`;

  type Row = Record<string, unknown>;

  const menus: Row[] = [];
  const sections: Row[] = [];
  const menuItems: Row[] = [];
  const menuVersions: Row[] = [];
  const items: Row[] = [
    { id: 'item_1', tenantId: 't1', outletId: 'o1', sku: 'SKU1', type: 'FOOD', status: 'ACTIVE' },
  ];
  const translations: Row[] = [];

  const tx = {
    menu: {
      create: async (input: unknown) => {
        const { data } = input as {
          data: { status: unknown; tenantId: unknown; outletId: unknown };
        };
        const row: Row = {
          id: nextId(),
          version: 1,
          status: data.status,
          tenantId: data.tenantId,
          outletId: data.outletId,
          createdAt: now,
          updatedAt: now,
        };
        menus.push(row);
        return row;
      },
      findFirst: async (input: unknown) => {
        const { where, include } = input as {
          where: { id: unknown; tenantId: unknown; outletId: unknown };
          include?: { sections?: unknown };
        };
        const row = menus.find(
          (m) =>
            m.id === where.id && m.tenantId === where.tenantId && m.outletId === where.outletId,
        );
        if (!row) return null;
        if (include?.sections) {
          const s = sections
            .filter((x) => x.menuId === row.id)
            .sort((a, b) => Number(a.sortOrder) - Number(b.sortOrder));
          const withItems = s.map((sec) => ({
            ...sec,
            items: menuItems
              .filter((mi) => mi.menuSectionId === sec.id)
              .sort((a, b) => Number(a.sortOrder) - Number(b.sortOrder)),
          }));
          return { ...row, sections: withItems };
        }
        return row;
      },
      update: async (input: unknown) => {
        const { where, data } = input as { where: { id: unknown }; data: Record<string, unknown> };
        const row = menus.find((m) => m.id === where.id);
        if (!row) throw new Error('menu not found');
        Object.assign(row, data, { updatedAt: now });
        return row;
      },
    },
    menuSection: {
      create: async (input: unknown) => {
        const { data } = input as {
          data: { tenantId: unknown; outletId: unknown; menuId: unknown; sortOrder: unknown };
        };
        const row: Row = {
          id: nextId(),
          tenantId: data.tenantId,
          outletId: data.outletId,
          menuId: data.menuId,
          sortOrder: data.sortOrder,
          createdAt: now,
          updatedAt: now,
        };
        sections.push(row);
        return row;
      },
      deleteMany: async (input: unknown) => {
        const { where } = input as { where: { menuId: unknown } };
        const toDelete = sections.filter((s) => s.menuId === where.menuId).map((s) => s.id);
        for (const id of toDelete) {
          const idx = sections.findIndex((s) => s.id === id);
          if (idx >= 0) sections.splice(idx, 1);
        }
        for (let i = menuItems.length - 1; i >= 0; i--) {
          const row = menuItems[i];
          if (!row) continue;
          if (toDelete.includes(row.menuSectionId)) menuItems.splice(i, 1);
        }
        return { count: toDelete.length };
      },
    },
    menuItem: {
      create: async (input: unknown) => {
        const { data } = input as {
          data: {
            tenantId: unknown;
            outletId: unknown;
            menuSectionId: unknown;
            itemId: unknown;
            sortOrder: unknown;
          };
        };
        const row: Row = {
          id: nextId(),
          tenantId: data.tenantId,
          outletId: data.outletId,
          menuSectionId: data.menuSectionId,
          itemId: data.itemId,
          sortOrder: data.sortOrder,
          createdAt: now,
          updatedAt: now,
        };
        menuItems.push(row);
        return row;
      },
    },
    menuVersion: {
      findFirst: async (input: unknown) => {
        const { where } = input as { where: { menuId: unknown } };
        const rows = menuVersions.filter((v) => v.menuId === where.menuId);
        rows.sort((a, b) => Number(b.version) - Number(a.version));
        return rows[0] ?? null;
      },
      create: async (input: unknown) => {
        const { data } = input as { data: Record<string, unknown> };
        const row: Row = { id: nextId(), ...data, createdAt: now };
        menuVersions.push(row);
        return row;
      },
    },
    item: {
      count: async (input: unknown) => {
        const { where } = input as {
          where: { id?: { in?: unknown[] }; tenantId: unknown; outletId: unknown; status: unknown };
        };
        const ids = where.id?.in ?? [];
        return items.filter(
          (i) =>
            i.tenantId === where.tenantId &&
            i.outletId === where.outletId &&
            i.status === where.status &&
            ids.includes(i.id),
        ).length;
      },
      findMany: async (input: unknown) => {
        const { where } = input as {
          where: { id?: { in?: unknown[] }; tenantId: unknown; outletId: unknown };
        };
        const ids = where.id?.in ?? [];
        return items.filter(
          (i) =>
            i.tenantId === where.tenantId && i.outletId === where.outletId && ids.includes(i.id),
        );
      },
    },
    translation: {
      upsert: async (input: unknown) => {
        const { where, create, update } = input as {
          where: { tenantId_outletId_entityType_entityId_locale_field: Record<string, unknown> };
          create: Record<string, unknown>;
          update: Record<string, unknown>;
        };
        const key = where.tenantId_outletId_entityType_entityId_locale_field;
        const idx = translations.findIndex(
          (t) =>
            t.tenantId === key.tenantId &&
            t.outletId === key.outletId &&
            t.entityType === key.entityType &&
            t.entityId === key.entityId &&
            t.locale === key.locale &&
            t.field === key.field,
        );
        if (idx >= 0) {
          translations[idx] = { ...translations[idx], ...update, updatedAt: now };
          return translations[idx];
        }
        const row: Row = { ...create, id: nextId(), createdAt: now, updatedAt: now };
        translations.push(row);
        return row;
      },
      findMany: async (input: unknown) => {
        const { where } = input as {
          where: { tenantId: unknown; outletId: unknown; OR?: Array<Record<string, unknown>> };
        };
        const ors = where.OR ?? [];
        return translations.filter((t) => {
          if (t.tenantId !== where.tenantId || t.outletId !== where.outletId) return false;
          return ors.some((cond) => {
            const entityType = cond.entityType;
            const entityId = cond.entityId as unknown;
            if (entityType !== t.entityType) return false;
            if (typeof entityId === 'string') return entityId === t.entityId;
            if (typeof entityId === 'object' && entityId && 'in' in entityId) {
              const arr = (entityId as { in?: unknown[] }).in ?? [];
              return arr.includes(t.entityId);
            }
            return false;
          });
        });
      },
    },
    $transaction: async (arg: unknown) => {
      if (Array.isArray(arg)) {
        const out: unknown[] = [];
        for (const p of arg) out.push(await p);
        return out;
      }
      return await (arg as (client: unknown) => Promise<unknown>)(tx);
    },
  };

  return tx;
}

describe('Menu composition & publish (C1-04) (e2e-ish)', () => {
  it('RBAC: POST /menus/:id/publish -> 403 without catalog:manage', async () => {
    const token = await makeToken({
      userId: 'u1',
      tenantId: 't1',
      outletIds: ['o1'],
      permissions: ['catalog:view'],
    });
    const fakeDb = makeFakeDb();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue(fakeDb)
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .post('/menus/does-not-matter/publish')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    await app.close();
  });

  it('Create -> Update -> Publish -> Fetch version', async () => {
    const token = await makeToken({
      userId: 'u1',
      tenantId: 't1',
      outletIds: ['o1'],
      permissions: ['catalog:manage', 'catalog:view'],
    });
    const fakeDb = makeFakeDb();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue(fakeDb)
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const created = await request(app.getHttpServer())
      .post('/menus')
      .set('Authorization', `Bearer ${token}`)
      .send({ i18n: { translations: [{ locale: 'EN', name: 'Main Menu' }] }, sections: [] })
      .expect(201);

    const menuId = created.body.id;
    if (!menuId) throw new Error('Missing menuId');

    await request(app.getHttpServer())
      .patch(`/menus/${menuId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        sections: [
          {
            sortOrder: 1,
            i18n: { translations: [{ locale: 'EN', name: 'Burgers' }] },
            items: [{ itemId: 'item_1', sortOrder: 1 }],
          },
        ],
      })
      .expect(200);

    const published = await request(app.getHttpServer())
      .post(`/menus/${menuId}/publish`)
      .set('Authorization', `Bearer ${token}`)
      .expect(201);

    const version = published.body.version;
    if (typeof version !== 'number') throw new Error('Missing version');

    const fetched = await request(app.getHttpServer())
      .get(`/menus/${menuId}/versions/${version}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    if (!fetched.body?.snapshot?.menu?.sections?.length)
      throw new Error('Missing snapshot sections');

    // Published menus are read-only.
    await request(app.getHttpServer())
      .patch(`/menus/${menuId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ i18n: { translations: [{ locale: 'EN', name: 'Should Fail' }] } })
      .expect(409);

    await request(app.getHttpServer())
      .post(`/menus/${menuId}/publish`)
      .set('Authorization', `Bearer ${token}`)
      .expect(409);

    await app.close();
  });
});
