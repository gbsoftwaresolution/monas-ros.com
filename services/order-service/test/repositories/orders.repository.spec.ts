/* services/order-service/test/repositories/orders.repository.spec.ts */

import { Test } from '@nestjs/testing';

import { DatabaseModule } from '../../src/database/database.module.js';
import { DatabaseService } from '../../src/database/database.service.js';
import { OrdersRepository } from '../../src/orders/repositories/orders.repository.js';

type PrismaCreateArgs<T> = { data: T };

describe('OrdersRepository', () => {
  it('creates and reads back an order', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [OrdersRepository],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        order: {
          create: async ({ data }: PrismaCreateArgs<Record<string, unknown>>) => ({
            id: 'o1',
            createdAt: new Date(),
            updatedAt: new Date(),
            ...data,
          }),
          findFirst: async ({ where }: { where: Record<string, unknown> }) => ({
            id: where.id,
            tenantId: where.tenantId,
            outletId: where.outletId,
          }),
          findMany: async () => [],
        },
      })
      .compile();

    const repo = moduleRef.get(OrdersRepository);

    const created = await repo.create({
      tenantId: 't1',
      outletId: 'out1',
      channel: 'POS',
      currency: 'SAR',
      customerName: 'Naveen',
      notes: null,
    });

    expect(created.tenantId).toBe('t1');
    expect(created.status).toBe('DRAFT');

    const found = await repo.findById({ id: 'o1', tenantId: 't1', outletId: 'out1' });
    expect(found?.id).toBe('o1');
  });
});
