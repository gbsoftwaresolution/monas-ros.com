/* services/payment-service/test/refund.e2e-spec.ts */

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

function now(): Date {
  return new Date();
}

function uuid(prefix: string): string {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

type IntentRow = {
  id: string;
  tenantId: string;
  outletId: string;
  orderId: string;
  amount: string;
  currency: string;
  status: string;
  provider: string;
  providerIntentId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type ChargeRow = {
  id: string;
  paymentIntentId: string;
  amount: string;
  currency: string;
  providerChargeId: string | null;
  status: 'AUTHORIZED' | 'CAPTURED' | 'FAILED';
  createdAt: Date;
  intent?: IntentRow;
};

type RefundRow = {
  id: string;
  paymentChargeId: string;
  amount: string;
  currency: string;
  providerRefundId: string | null;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED';
  createdAt: Date;
  charge?: ChargeRow;
};

type Where = Record<string, unknown>;

function matchesWhere(row: Record<string, unknown>, where: Record<string, unknown>): boolean {
  for (const [k, v] of Object.entries(where)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const obj = v as Record<string, unknown>;
      if ('intent' in obj) {
        const rel = (row[k] as unknown as Record<string, unknown>) ?? {};
        const relIntent =
          rel.intent && typeof rel.intent === 'object'
            ? (rel.intent as Record<string, unknown>)
            : rel;
        if (!matchesWhere(relIntent, obj.intent as Record<string, unknown>)) return false;
        continue;
      }
      if ('charge' in obj) {
        const rel = (row[k] as unknown as Record<string, unknown>) ?? {};
        const relCharge =
          rel.charge && typeof rel.charge === 'object'
            ? (rel.charge as Record<string, unknown>)
            : rel;
        if (!matchesWhere(relCharge, obj.charge as Record<string, unknown>)) return false;
        continue;
      }

      // Support Prisma-style nested where like: { intent: { tenantId, outletId } }
      const nestedRow = row[k];
      if (nestedRow && typeof nestedRow === 'object' && !Array.isArray(nestedRow)) {
        if (!matchesWhere(nestedRow as Record<string, unknown>, obj)) return false;
        continue;
      }
    }

    if (row[k] !== v) return false;
  }
  return true;
}

describe('Refund APIs (e2e)', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  it('creates partial refunds, enforces balance, and is idempotent', async () => {
    const intents = new Map<string, IntentRow>();
    const charges = new Map<string, ChargeRow>();
    const refunds = new Map<string, RefundRow>();

    const tenantId = 't1';
    const outletId = 'o1';
    const orderId = 'ord_1';

    const intent: IntentRow = {
      id: 'pi_1',
      tenantId,
      outletId,
      orderId,
      amount: '10',
      currency: 'SAR',
      status: 'CAPTURED',
      provider: 'sim',
      providerIntentId: null,
      createdAt: now(),
      updatedAt: now(),
    };
    intents.set(intent.id, intent);

    const charge: ChargeRow = {
      id: 'ch_1',
      paymentIntentId: intent.id,
      amount: '10',
      currency: 'SAR',
      providerChargeId: null,
      status: 'CAPTURED',
      createdAt: now(),
      intent,
    };
    charges.set(charge.id, charge);

    type Tx = {
      paymentCharge: {
        findFirst: (args: { where: Where }) => Promise<ChargeRow | null>;
      };
      paymentRefund: {
        findFirst: (args: { where: Where }) => Promise<RefundRow | null>;
        findMany: (args: { where: Where }) => Promise<RefundRow[]>;
        create: (args: { data: Record<string, unknown> }) => Promise<RefundRow>;
      };
    };

    const db: Tx & { $transaction: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T> } = {
      $transaction: async <T>(fn: (tx: Tx) => Promise<T>): Promise<T> => fn(db),
      paymentCharge: {
        findFirst: async ({ where }: { where: Where }) => {
          const id = typeof where.id === 'string' ? where.id : undefined;
          if (!id) return null;
          const row = charges.get(id);
          if (!row) return null;
          const ok = matchesWhere({ ...row, intent: row.intent }, where as Record<string, unknown>);
          return ok ? row : null;
        },
      },
      paymentRefund: {
        findFirst: async ({ where }: { where: Where }) => {
          for (const r of refunds.values()) {
            const chargeRow = charges.get(r.paymentChargeId);
            const intentRow = chargeRow ? intents.get(chargeRow.paymentIntentId) : undefined;
            const hydrated = {
              ...r,
              charge: chargeRow ? { ...chargeRow, intent: intentRow } : undefined,
            };
            if (matchesWhere(hydrated as unknown as Record<string, unknown>, where))
              return hydrated as RefundRow;
          }
          return null;
        },
        findMany: async ({ where }: { where: Where }) => {
          const result: RefundRow[] = [];
          for (const r of refunds.values()) {
            const chargeRow = charges.get(r.paymentChargeId);
            const intentRow = chargeRow ? intents.get(chargeRow.paymentIntentId) : undefined;
            const hydrated = {
              ...r,
              charge: chargeRow ? { ...chargeRow, intent: intentRow } : undefined,
            };

            // Support both shapes used by the service:
            // - { paymentChargeId }
            // - { charge: { intent: { tenantId, outletId, orderId? }, id? } }
            const hasNested = typeof where.charge === 'object' && where.charge !== null;
            if (hasNested) {
              if (!matchesWhere(hydrated as unknown as Record<string, unknown>, where)) continue;
            } else if (
              typeof where.paymentChargeId === 'string' &&
              r.paymentChargeId !== where.paymentChargeId
            ) {
              continue;
            }

            result.push(hydrated as RefundRow);
          }
          return result;
        },
        create: async ({ data }: { data: Record<string, unknown> }) => {
          const row: RefundRow = {
            id: (typeof data.id === 'string' ? data.id : undefined) ?? uuid('refund'),
            paymentChargeId: String(data.paymentChargeId),
            amount: String(data.amount),
            currency: String(data.currency),
            providerRefundId:
              typeof data.providerRefundId === 'string' ? data.providerRefundId : null,
            status: String(data.status) as RefundRow['status'],
            createdAt: now(),
          };
          refunds.set(row.id, row);
          return row;
        },
      },
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue(db)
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
      payload: { tenantId, outletIds: [outletId], permissions: ['payment:refund', 'payment:view'] },
    });

    // 1) create partial refund 4
    const r1 = await request(app.getHttpServer())
      .post('/refunds')
      .set('authorization', `Bearer ${token}`)
      .set('idempotency-key', 'k1')
      .send({ paymentChargeId: charge.id, amount: 4 })
      .expect(201);

    expect(r1.body.refund.amount).toBe('4');

    // 2) replay same request with same key -> same id, no duplicate
    const r1b = await request(app.getHttpServer())
      .post('/refunds')
      .set('authorization', `Bearer ${token}`)
      .set('idempotency-key', 'k1')
      .send({ paymentChargeId: charge.id, amount: 4 })
      .expect(201);

    expect(r1b.body.refund.id).toBe(r1.body.refund.id);
    expect(refunds.size).toBe(1);

    // 3) second partial refund 6 -> ok (remaining 6)
    await request(app.getHttpServer())
      .post('/refunds')
      .set('authorization', `Bearer ${token}`)
      .set('idempotency-key', 'k2')
      .send({ paymentChargeId: charge.id, amount: 6 })
      .expect(201);

    expect(refunds.size).toBe(2);

    // 4) over-refund -> 409
    await request(app.getHttpServer())
      .post('/refunds')
      .set('authorization', `Bearer ${token}`)
      .set('idempotency-key', 'k3')
      .send({ paymentChargeId: charge.id, amount: 1 })
      .expect(409);

    // 5) list by order
    await request(app.getHttpServer())
      .get(`/refunds?orderId=${orderId}`)
      .set('authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.items.length).toBe(2);
      });

    // 6) RBAC denial
    const noPerm = await signToken({
      sub: 'u2',
      payload: { tenantId, outletIds: [outletId], permissions: [] },
    });
    await request(app.getHttpServer())
      .get('/refunds')
      .set('authorization', `Bearer ${noPerm}`)
      .expect(403);

    await app.close();
  });
});
