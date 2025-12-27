/* services/order-service/test/order-transition.service.spec.ts */

import { Test } from '@nestjs/testing';

import { BadRequestException, ConflictException } from '@nestjs/common';

import { DatabaseService } from '../src/database/database.service.js';
import type { RequestWithContext } from '../src/common/request-context.js';
import { OrdersRepository } from '../src/orders/repositories/orders.repository.js';
import { OrderDomainEvents } from '../src/orders/services/order-domain-events.js';
import { IdempotencyService } from '../src/orders/services/idempotency.service.js';
import { OrderTransitionService } from '../src/orders/services/order-transition.service.js';
import { TotalsService } from '../src/orders/services/totals.service.js';

describe('OrderTransitionService (unit)', () => {
  type TxClient = {
    order: { update: () => Promise<{ id: string }> };
    orderPaymentRef: { create: () => Promise<{ id: string }> };
  };

  async function build(overrides?: {
    orderStatus?: 'DRAFT' | 'PLACED' | 'PAID' | 'CANCELED';
  }): Promise<OrderTransitionService> {
    const status = overrides?.orderStatus ?? 'DRAFT';

    const moduleRef = await Test.createTestingModule({
      providers: [
        OrderTransitionService,
        DatabaseService,
        OrdersRepository,
        TotalsService,
        IdempotencyService,
        OrderDomainEvents,
      ],
    })
      .overrideProvider(OrdersRepository)
      .useValue({
        findById: async () => ({
          id: 'o1',
          tenantId: 't1',
          outletId: 'out1',
          status,
          subtotal: 0,
          discountsTotal: 0,
          taxTotal: 0,
          grandTotal: 0,
        }),
      })
      .overrideProvider(DatabaseService)
      .useValue({
        orderLine: {
          count: async () => 1,
          findMany: async () => [],
        },
        orderLineModifier: {
          findMany: async () => [],
        },
        orderDiscount: {
          findMany: async () => [],
        },
        orderPaymentRef: {
          create: async () => ({ id: 'p1' }),
        },
        order: {
          update: async () => ({ id: 'o1' }),
          findFirst: async () => ({
            id: 'o1',
            tenantId: 't1',
            outletId: 'out1',
            status,
            subtotal: 0,
            discountsTotal: 0,
            taxTotal: 0,
            grandTotal: 0,
          }),
        },
        $transaction: async (fn: (tx: TxClient) => Promise<void>) => {
          const tx: TxClient = {
            order: { update: async () => ({ id: 'o1' }) },
            orderPaymentRef: { create: async () => ({ id: 'p1' }) },
          };
          await fn(tx);
        },
      })
      .overrideProvider(TotalsService)
      .useValue({
        compute: () => ({ subtotal: '0', discountsTotal: '0', taxTotal: '0', grandTotal: '0' }),
      })
      .overrideProvider(IdempotencyService)
      .useValue({
        run: async ({ handler }: { handler: () => Promise<unknown> }) => await handler(),
      })
      .overrideProvider(OrderDomainEvents)
      .useValue({ emit: () => {} })
      .compile();

    return moduleRef.get(OrderTransitionService);
  }

  it('throws 400 if Idempotency-Key is missing', async () => {
    const svc = await build();

    const req: RequestWithContext = {
      headers: {},
      context: { auth: { userId: 'u1', tenantId: 't1', outletIds: ['out1'], permissions: [] } },
    };

    await expect(svc.place(req, { id: 'o1' })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws 409 on cancel from PAID', async () => {
    const svc = await build({ orderStatus: 'PAID' });

    const req: RequestWithContext = {
      headers: { 'idempotency-key': 'k1' },
      context: { auth: { userId: 'u1', tenantId: 't1', outletIds: ['out1'], permissions: [] } },
    };

    await expect(svc.cancel(req, { id: 'o1', reason: 'test' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
