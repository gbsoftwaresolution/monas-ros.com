/* services/order-service/test/repositories/order-lines.repository.spec.ts */

import { Test } from '@nestjs/testing';

import { DatabaseModule } from '../../src/database/database.module.js';
import { DatabaseService } from '../../src/database/database.service.js';
import { OrderLinesRepository } from '../../src/orders/repositories/order-lines.repository.js';

type PrismaCreateArgs<T> = { data: T };

describe('OrderLinesRepository', () => {
  it('creates a line and modifier', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [OrderLinesRepository],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        orderLine: {
          create: async ({ data }: PrismaCreateArgs<Record<string, unknown>>) => ({
            id: 'l1',
            createdAt: new Date(),
            updatedAt: new Date(),
            ...data,
          }),
          findMany: async () => [],
        },
        orderLineModifier: {
          create: async ({ data }: PrismaCreateArgs<Record<string, unknown>>) => ({
            id: 'm1',
            createdAt: new Date(),
            updatedAt: new Date(),
            ...data,
          }),
          findMany: async () => [],
        },
      })
      .compile();

    const repo = moduleRef.get(OrderLinesRepository);

    const line = await repo.createLine({
      orderId: 'o1',
      tenantId: 't1',
      outletId: 'out1',
      itemId: 'item1',
      itemNameSnapshot: 'Burger',
      qty: 2,
      unitPriceSnapshot: '10.00',
      lineTotal: '20.00',
    });

    expect(line.orderId).toBe('o1');

    const mod = await repo.addModifier({
      orderLineId: 'l1',
      modifierId: 'mod1',
      modifierNameSnapshot: 'Cheese',
      qty: 1,
      unitPriceSnapshot: '2.00',
      lineTotal: '2.00',
    });

    expect(mod.orderLineId).toBe('l1');
  });
});
