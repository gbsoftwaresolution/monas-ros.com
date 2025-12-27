/* services/order-service/test/repositories/idempotency-keys.repository.spec.ts */

import { Test } from '@nestjs/testing';

import { DatabaseModule } from '../../src/database/database.module.js';
import { DatabaseService } from '../../src/database/database.service.js';
import { IdempotencyKeysRepository } from '../../src/orders/repositories/idempotency-keys.repository.js';

type PrismaFindUniqueArgs = { where: Record<string, unknown> };
type PrismaCreateArgs<T> = { data: T };

describe('IdempotencyKeysRepository', () => {
  it('creates and finds an idempotency key by compound unique', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [IdempotencyKeysRepository],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        idempotencyKey: {
          findUnique: async ({ where }: PrismaFindUniqueArgs) => {
            if (!where?.tenantId_outletId_key_route) return null;
            return { id: 'k1', ...(where.tenantId_outletId_key_route as Record<string, unknown>) };
          },
          create: async ({ data }: PrismaCreateArgs<Record<string, unknown>>) => ({
            id: 'k1',
            createdAt: new Date(),
            ...data,
          }),
        },
      })
      .compile();

    const repo = moduleRef.get(IdempotencyKeysRepository);

    const created = await repo.create({
      tenantId: 't1',
      outletId: 'out1',
      key: 'idem-1',
      route: 'POST /orders',
      requestHash: 'hash',
      responseBody: { ok: true },
      expiresAt: new Date(Date.now() + 60_000),
    });

    expect(created.tenantId).toBe('t1');

    const found = await repo.findByKey({
      tenantId: 't1',
      outletId: 'out1',
      key: 'idem-1',
      route: 'POST /orders',
    });
    expect(found?.id).toBe('k1');
  });
});
