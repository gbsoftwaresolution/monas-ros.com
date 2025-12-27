/* services/order-service/test/order-transition.e2e-spec.ts */

import request from 'supertest';
import { SignJWT } from 'jose';
import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { AppModule } from '../src/app.module.js';
import { DatabaseService } from '../src/database/database.service.js';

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

function now(): Date {
  return new Date();
}

function uuid(prefix: string): string {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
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
  placedAt: Date | null;
  paidAt: Date | null;
  canceledAt: Date | null;
  canceledReason: string | null;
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

type PaymentRefRow = {
  id: string;
  orderId: string;
  paymentIntentId: string;
  status: string;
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

describe('Order transitions (e2e)', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  it('places a DRAFT order (requires at least 1 line)', async () => {
    const orders = new Map<string, OrderRow>();
    const lines = new Map<string, OrderLineRow>();
    const discounts = new Map<string, DiscountRow>();
    const paymentRefs = new Map<string, PaymentRefRow>();
    const idempotency = new Map<string, IdempotencyRow>();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue({
        $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
          await fn({
            order: {
              update: async ({
                where,
                data,
              }: {
                where: { id: string };
                data: Partial<OrderRow>;
              }) => {
                const row = orders.get(where.id);
                if (!row) throw new Error('not found');
                const updated: OrderRow = { ...row, ...data, updatedAt: now() } as OrderRow;
                orders.set(where.id, updated);
                return updated;
              },
            },
            orderPaymentRef: {
              create: async ({
                data,
              }: {
                data: Omit<PaymentRefRow, 'id' | 'createdAt' | 'updatedAt'>;
              }) => {
                const row: PaymentRefRow = {
                  id: uuid('pay'),
                  createdAt: now(),
                  updatedAt: now(),
                  ...data,
                };
                paymentRefs.set(row.id, row);
                return row;
              },
            },
          }),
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
          count: async ({ where }: { where: { orderId: string } }) => {
            return [...lines.values()].filter((l) => l.orderId === where.orderId).length;
          },
          findMany: async ({ where }: { where: { orderId: string } }) => {
            return [...lines.values()].filter((l) => l.orderId === where.orderId);
          },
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
        },
        orderLineModifier: {
          findMany: async () => [],
        },
        orderDiscount: {
          findMany: async ({ where }: { where: { orderId: string } }) => {
            return [...discounts.values()].filter((d) => d.orderId === where.orderId);
          },
        },
        orderPaymentRef: {
          create: async ({
            data,
          }: {
            data: Omit<PaymentRefRow, 'id' | 'createdAt' | 'updatedAt'>;
          }) => {
            const row: PaymentRefRow = {
              id: uuid('pay'),
              createdAt: now(),
              updatedAt: now(),
              ...data,
            };
            paymentRefs.set(row.id, row);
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
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const token = await signToken({
      sub: 'u1',
      payload: {
        tenantId: 't1',
        outletIds: ['out1'],
        permissions: ['order:create', 'order:edit', 'order:place'],
      },
    });

    // create draft order directly via API
    const created = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ channel: 'POS', currency: 'SAR' })
      .expect(201);

    const orderId = created.body.order.id as string;

    // placing without line fails
    await request(app.getHttpServer())
      .post(`/orders/${orderId}/place`)
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', 'place-1')
      .send({})
      .expect(409);

    // add a line
    await request(app.getHttpServer())
      .post(`/orders/${orderId}/lines`)
      .set('Authorization', `Bearer ${token}`)
      .send({ itemId: 'i1', itemName: 'Tea', qty: 1 })
      .expect(201);

    // place succeeds
    const placed = await request(app.getHttpServer())
      .post(`/orders/${orderId}/place`)
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', 'place-2')
      .send({})
      .expect(201);

    expect(placed.body.order.status).toBe('PLACED');

    await app.close();
  });

  it('marks a PLACED order as PAID with payment reference', async () => {
    const orders = new Map<string, OrderRow>();
    const lines = new Map<string, OrderLineRow>();
    const idempotency = new Map<string, IdempotencyRow>();
    const paymentRefs: PaymentRefRow[] = [];

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue({
        $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
          await fn({
            order: {
              update: async ({
                where,
                data,
              }: {
                where: { id: string };
                data: Partial<OrderRow>;
              }) => {
                const row = orders.get(where.id);
                if (!row) throw new Error('not found');
                const updated: OrderRow = { ...row, ...data, updatedAt: now() } as OrderRow;
                orders.set(where.id, updated);
                return updated;
              },
            },
            orderPaymentRef: {
              create: async ({
                data,
              }: {
                data: { orderId: string; paymentIntentId: string; status: string };
              }) => {
                const row: PaymentRefRow = {
                  id: uuid('pay'),
                  createdAt: now(),
                  updatedAt: now(),
                  orderId: data.orderId,
                  paymentIntentId: data.paymentIntentId,
                  status: data.status,
                };
                paymentRefs.push(row);
                return row;
              },
            },
          }),
        order: {
          findFirst: async ({ where }: { where: Partial<OrderRow> }) => {
            for (const row of orders.values()) {
              const ok = Object.entries(where).every(
                ([k, v]) => (row as unknown as Record<string, unknown>)[k] === v,
              );
              if (ok) return row;
            }
            return null;
          },
        },
        orderLine: {
          count: async ({ where }: { where: { orderId: string } }) => {
            return [...lines.values()].filter((l) => l.orderId === where.orderId).length;
          },
          findMany: async ({ where }: { where: { orderId: string } }) => {
            return [...lines.values()].filter((l) => l.orderId === where.orderId);
          },
        },
        orderLineModifier: {
          findMany: async () => [],
        },
        orderDiscount: {
          findMany: async () => [],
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

    // seed a PLACED order + one line (so placement invariants satisfied)
    const orderId = 'o1';
    orders.set(orderId, {
      id: orderId,
      tenantId: 't1',
      outletId: 'out1',
      channel: 'POS',
      status: 'PLACED',
      currency: 'SAR',
      customerName: null,
      notes: null,
      subtotal: '0.00',
      discountsTotal: '0.00',
      taxTotal: '0.00',
      grandTotal: '0.00',
      placedAt: now(),
      paidAt: null,
      canceledAt: null,
      canceledReason: null,
      createdAt: now(),
      updatedAt: now(),
    });
    lines.set('l1', {
      id: 'l1',
      orderId,
      tenantId: 't1',
      outletId: 'out1',
      itemId: 'i1',
      itemNameSnapshot: 'Tea',
      qty: 1,
      unitPriceSnapshot: '0.00',
      lineTotal: '0.00',
      createdAt: now(),
      updatedAt: now(),
    });

    const app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const token = await signToken({
      sub: 'u1',
      payload: { tenantId: 't1', outletIds: ['out1'], permissions: ['order:pay', 'order:edit'] },
    });

    const paid = await request(app.getHttpServer())
      .post(`/orders/${orderId}/pay`)
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', 'pay-1')
      .send({ paymentIntentId: 'pi_123' })
      .expect(201);

    expect(paid.body.order.status).toBe('PAID');
    expect(paymentRefs.length).toBe(1);
    expect(paymentRefs[0]?.paymentIntentId).toBe('pi_123');

    await app.close();
  });

  it('cancel is only allowed from DRAFT/PLACED', async () => {
    const orders = new Map<string, OrderRow>();
    const idempotency = new Map<string, IdempotencyRow>();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue({
        order: {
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
        orderLine: { count: async () => 1, findMany: async () => [] },
        orderLineModifier: { findMany: async () => [] },
        orderDiscount: { findMany: async () => [] },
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

    const orderId = 'o1';
    orders.set(orderId, {
      id: orderId,
      tenantId: 't1',
      outletId: 'out1',
      channel: 'POS',
      status: 'PAID',
      currency: 'SAR',
      customerName: null,
      notes: null,
      subtotal: '0.00',
      discountsTotal: '0.00',
      taxTotal: '0.00',
      grandTotal: '0.00',
      placedAt: now(),
      paidAt: now(),
      canceledAt: null,
      canceledReason: null,
      createdAt: now(),
      updatedAt: now(),
    });

    const app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const token = await signToken({
      sub: 'u1',
      payload: { tenantId: 't1', outletIds: ['out1'], permissions: ['order:cancel', 'order:edit'] },
    });

    await request(app.getHttpServer())
      .post(`/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', 'cancel-1')
      .send({ reason: 'Customer changed mind' })
      .expect(409);

    await app.close();
  });
});
