import { Test } from '@nestjs/testing';

import { RefundService } from '../src/payments/services/refund.service.js';
import { DatabaseService } from '../src/database/database.service.js';
import type { RequestWithContext } from '../src/common/request-context.js';
import { DatabaseModule } from '../src/database/database.module.js';

type ChargeRow = {
  id: string;
  amount: string | number;
  currency: string;
  status: 'AUTHORIZED' | 'CAPTURED' | 'FAILED';
};

type RefundRow = {
  id: string;
  paymentChargeId: string;
  amount: string | number;
  currency: string;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED';
  providerRefundId: string | null;
  createdAt: Date;
  charge?: { intent?: { tenantId: string; outletId: string } };
};

function makeReq(input: {
  tenantId: string;
  outletId: string;
  permissions: string[];
  idempotencyKey?: string;
}): RequestWithContext {
  return {
    headers: input.idempotencyKey ? { 'idempotency-key': input.idempotencyKey } : {},
    context: {
      auth: {
        userId: 'u1',
        tenantId: input.tenantId,
        outletIds: [input.outletId],
        permissions: input.permissions,
      },
    },
  };
}

describe('RefundService', () => {
  it('rejects refunds for non-CAPTURED charges', async () => {
    type Tx = {
      paymentRefund: {
        findFirst: () => Promise<RefundRow | null>;
        findMany: () => Promise<RefundRow[]>;
      };
      paymentCharge: {
        findFirst: () => Promise<ChargeRow | null>;
      };
    };

    type Db = {
      $transaction: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T>;
    };

    const moduleRef = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [RefundService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        $transaction: async <T>(fn: (tx: Tx) => Promise<T>): Promise<T> =>
          fn({
            paymentRefund: { findFirst: async () => null, findMany: async () => [] },
            paymentCharge: {
              findFirst: async () =>
                ({
                  id: 'c1',
                  amount: '10',
                  currency: 'SAR',
                  status: 'AUTHORIZED',
                }) satisfies ChargeRow,
            },
          }),
      } satisfies Db)
      .compile();

    const svc = moduleRef.get(RefundService);

    await expect(
      svc.create(
        makeReq({
          tenantId: 't1',
          outletId: 'o1',
          permissions: ['payment:refund'],
          idempotencyKey: 'k1',
        }),
        {
          paymentChargeId: 'c1',
          amount: 1,
        },
      ),
    ).rejects.toThrow('Only CAPTURED charges are refundable');
  });

  it('rejects over-refund attempts', async () => {
    type Tx = {
      paymentRefund: {
        findFirst: () => Promise<RefundRow | null>;
        findMany: () => Promise<RefundRow[]>;
        create: () => Promise<RefundRow>;
      };
      paymentCharge: {
        findFirst: () => Promise<ChargeRow | null>;
      };
    };

    type Db = {
      $transaction: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T>;
    };

    const moduleRef = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [RefundService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        $transaction: async <T>(fn: (tx: Tx) => Promise<T>): Promise<T> =>
          fn({
            paymentRefund: {
              findFirst: async () => null,
              findMany: async () => [
                {
                  id: 'r1',
                  paymentChargeId: 'c1',
                  amount: '7',
                  currency: 'SAR',
                  status: 'SUCCEEDED',
                  providerRefundId: null,
                  createdAt: new Date(),
                } satisfies RefundRow,
              ],
              create: async () => {
                throw new Error('should not create');
              },
            },
            paymentCharge: {
              findFirst: async () =>
                ({
                  id: 'c1',
                  amount: '10',
                  currency: 'SAR',
                  status: 'CAPTURED',
                }) satisfies ChargeRow,
            },
          }),
      } satisfies Db)
      .compile();

    const svc = moduleRef.get(RefundService);

    await expect(
      svc.create(
        makeReq({
          tenantId: 't1',
          outletId: 'o1',
          permissions: ['payment:refund'],
          idempotencyKey: 'k1',
        }),
        {
          paymentChargeId: 'c1',
          amount: 5,
        },
      ),
    ).rejects.toThrow('Refund amount exceeds refundable balance');
  });
});
