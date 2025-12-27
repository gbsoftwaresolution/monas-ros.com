/* services/order-service/test/order-draft.e2e-spec.ts */

import request from 'supertest';
import { SignJWT } from 'jose';

import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { DatabaseService } from '../src/database/database.service.js';
import { AppModule } from '../src/app.module.js';

type AuthPayload = {
  tenantId: string;
  outletIds: string[];
  permissions: string[];
};

async function signToken(input: { sub: string; payload: AuthPayload }): Promise<string> {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');

  return await new SignJWT(input.payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.sub)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(new TextEncoder().encode(secret));
}

type OrderRow = {
  id: string;
  tenantId: string;
  outletId: string;
  channel: string;
  status: string;
  currency: string;
  customerName: string | null;
  notes: string | null;
  subtotal: string;
  discountsTotal: string;
  taxTotal: string;
  grandTotal: string;
  createdAt: Date;
  updatedAt: Date;
};

type OrderLineRow = {
  id: string;
  orderId: string;
  tenantId: string;
  outletId: string;
  itemId: string;
  itemNameSnapshot: string;
  qty: number;
  unitPriceSnapshot: string;
  lineTotal: string;
  createdAt: Date;
  updatedAt: Date;
};

type ModifierRow = {
  id: string;
  orderLineId: string;
  modifierId: string;
  modifierNameSnapshot: string;
  qty: number;
  unitPriceSnapshot: string;
  lineTotal: string;
  createdAt: Date;
  updatedAt: Date;
};

type DiscountRow = {
  id: string;
  orderId: string;
  type: string;
  value: string;
  reason: string | null;
  approvedByUserId: string | null;
  amountApplied: string;
  createdAt: Date;
  updatedAt: Date;
};

type IdempotencyRow = {
  id: string;
  tenantId: string;
  outletId: string;
  key: string;
  route: string;
  requestHash: string;
  responseBody: unknown;
  createdAt: Date;
  expiresAt: Date;
};

function now(): Date {
  return new Date();
}

function uuid(prefix: string): string {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

describe('Order draft APIs (e2e)', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  it('creates DRAFT order and allows line/mutation (totals deterministic)', async () => {
    const orders = new Map<string, OrderRow>();
    const lines = new Map<string, OrderLineRow>();
    const modifiers = new Map<string, ModifierRow>();
    const discounts = new Map<string, DiscountRow>();
    const idempotency = new Map<string, IdempotencyRow>();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue({
        order: {
          create: async ({ data }: { data: Omit<OrderRow, 'id' | 'createdAt' | 'updatedAt'> }) => {
            const row: OrderRow = {
              id: uuid('order'),
              createdAt: now(),
              updatedAt: now(),
              ...data,
            };
            orders.set(row.id, row);
            return row;
          },
          findFirst: async ({ where }: { where: Partial<OrderRow> }) => {
            for (const row of orders.values()) {
              const ok = Object.entries(where).every(
                ([k, v]) => (row as unknown as Record<string, unknown>)[k] === v,
              );
              if (ok) return row;
            }
            return null;
          },
          update: async ({ where, data }: { where: { id: string }; data: Partial<OrderRow> }) => {
            const row = orders.get(where.id);
            if (!row) throw new Error('not found');
            const updated: OrderRow = { ...row, ...data, updatedAt: now() } as OrderRow;
            orders.set(where.id, updated);
            return updated;
          },
        },
        orderLine: {
          create: async ({
            data,
          }: {
            data: Omit<OrderLineRow, 'id' | 'createdAt' | 'updatedAt'>;
          }) => {
            const row: OrderLineRow = {
              id: uuid('line'),
              createdAt: now(),
              updatedAt: now(),
              ...data,
            };
            lines.set(row.id, row);
            return row;
          },
          findMany: async ({ where }: { where: { orderId: string } }) => {
            return [...lines.values()].filter((l) => l.orderId === where.orderId);
          },
          findFirst: async ({ where }: { where: { id: string; orderId: string } }) => {
            const row = lines.get(where.id);
            if (!row) return null;
            return row.orderId === where.orderId ? row : null;
          },
          update: async ({
            where,
            data,
          }: {
            where: { id: string };
            data: Partial<OrderLineRow>;
          }) => {
            const row = lines.get(where.id);
            if (!row) throw new Error('not found');
            const updated: OrderLineRow = { ...row, ...data, updatedAt: now() } as OrderLineRow;
            lines.set(where.id, updated);
            return updated;
          },
          delete: async ({ where }: { where: { id: string } }) => {
            const row = lines.get(where.id);
            if (!row) throw new Error('not found');
            // cascade delete modifiers
            for (const m of [...modifiers.values()]) {
              if (m.orderLineId === where.id) modifiers.delete(m.id);
            }
            lines.delete(where.id);
            return row;
          },
        },
        orderLineModifier: {
          create: async ({
            data,
          }: {
            data: Omit<ModifierRow, 'id' | 'createdAt' | 'updatedAt'>;
          }) => {
            const row: ModifierRow = {
              id: uuid('mod'),
              createdAt: now(),
              updatedAt: now(),
              ...data,
            };
            modifiers.set(row.id, row);
            return row;
          },
          findMany: async ({ where }: { where: { orderLineId?: { in: string[] } } }) => {
            const inIds = where.orderLineId?.in ?? [];
            return [...modifiers.values()].filter((m) => inIds.includes(m.orderLineId));
          },
          findFirst: async ({ where }: { where: { orderLineId: string; modifierId: string } }) => {
            for (const row of modifiers.values()) {
              if (row.orderLineId === where.orderLineId && row.modifierId === where.modifierId)
                return row;
            }
            return null;
          },
          update: async ({
            where,
            data,
          }: {
            where: { id: string };
            data: Partial<ModifierRow>;
          }) => {
            const row = modifiers.get(where.id);
            if (!row) throw new Error('not found');
            const updated: ModifierRow = { ...row, ...data, updatedAt: now() } as ModifierRow;
            modifiers.set(where.id, updated);
            return updated;
          },
          delete: async ({ where }: { where: { id: string } }) => {
            const row = modifiers.get(where.id);
            if (!row) throw new Error('not found');
            modifiers.delete(where.id);
            return row;
          },
        },
        orderDiscount: {
          create: async ({
            data,
          }: {
            data: Omit<DiscountRow, 'id' | 'createdAt' | 'updatedAt'>;
          }) => {
            const row: DiscountRow = {
              id: uuid('disc'),
              createdAt: now(),
              updatedAt: now(),
              ...data,
            };
            discounts.set(row.id, row);
            return row;
          },
          findMany: async ({ where }: { where: { orderId: string } }) => {
            return [...discounts.values()].filter((d) => d.orderId === where.orderId);
          },
          findFirst: async ({ where }: { where: { id: string; orderId: string } }) => {
            const row = discounts.get(where.id);
            if (!row) return null;
            return row.orderId === where.orderId ? row : null;
          },
          update: async ({
            where,
            data,
          }: {
            where: { id: string };
            data: Partial<DiscountRow>;
          }) => {
            const row = discounts.get(where.id);
            if (!row) throw new Error('not found');
            const updated: DiscountRow = { ...row, ...data, updatedAt: now() } as DiscountRow;
            discounts.set(where.id, updated);
            return updated;
          },
          delete: async ({ where }: { where: { id: string } }) => {
            const row = discounts.get(where.id);
            if (!row) throw new Error('not found');
            discounts.delete(where.id);
            return row;
          },
        },
        idempotencyKey: {
          findUnique: async ({
            where,
          }: {
            where: {
              tenantId_outletId_key_route: {
                tenantId: string;
                outletId: string;
                key: string;
                route: string;
              };
            };
          }) => {
            const k = `${where.tenantId_outletId_key_route.tenantId}|${where.tenantId_outletId_key_route.outletId}|${where.tenantId_outletId_key_route.key}|${where.tenantId_outletId_key_route.route}`;
            return idempotency.get(k) ?? null;
          },
          create: async ({ data }: { data: Omit<IdempotencyRow, 'id' | 'createdAt'> }) => {
            const row: IdempotencyRow = { id: uuid('idem'), createdAt: now(), ...data };
            const k = `${row.tenantId}|${row.outletId}|${row.key}|${row.route}`;
            idempotency.set(k, row);
            return row;
          },
        },
      })
      .compile();

    const app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const token = await signToken({
      sub: 'u1',
      payload: { tenantId: 't1', outletIds: ['out1'], permissions: ['order:create', 'order:edit'] },
    });

    const created = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', 'k1')
      .send({ channel: 'POS', currency: 'SAR' })
      .expect(201);

    const orderId = created.body.order.id as string;

    await request(app.getHttpServer())
      .post(`/orders/${orderId}/lines`)
      .set('Authorization', `Bearer ${token}`)
      .send({ itemId: 'i1', itemName: 'Tea', qty: 1 })
      .expect(201);

    const after = await request(app.getHttpServer())
      .get(`/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(after.body.order.status).toBe('DRAFT');
    expect(after.body.order.subtotal).toBe('0.00');
    expect(after.body.order.grandTotal).toBe('0.00');

    await app.close();
  });

  it('denies without RBAC permission', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue({
        order: {
          create: async () => ({ id: 'o1' }),
        },
      })
      .compile();

    const app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const token = await signToken({
      sub: 'u1',
      payload: { tenantId: 't1', outletIds: ['out1'], permissions: [] },
    });

    await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ channel: 'POS', currency: 'SAR' })
      .expect(403);

    await app.close();
  });
});
