/* services/kitchen-service/test/repositories/kitchen-stations.repository.spec.ts */

import { Test } from '@nestjs/testing';

import { DatabaseService } from '../../src/database/database.service.js';
import { KitchenStationsRepository } from '../../src/kitchen/repositories/kitchen-stations.repository.js';

type PrismaCreateArgs<T> = { data: T };

describe('KitchenStationsRepository', () => {
  it('creates and lists stations scoped by tenant/outlet', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [KitchenStationsRepository, DatabaseService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        kitchenStation: {
          create: async ({ data }: PrismaCreateArgs<Record<string, unknown>>) => ({
            id: 's1',
            ...data,
          }),
          findMany: async ({ where }: { where: Record<string, unknown> }) => [
            { id: 's1', ...where, name: 'Grill' },
          ],
        },
      })
      .compile();

    const repo = moduleRef.get(KitchenStationsRepository);

    const created = await repo.create({ tenantId: 't1', outletId: 'out1', name: 'Grill' });
    expect(created.id).toBe('s1');

    const listed = await repo.list({ tenantId: 't1', outletId: 'out1' });
    expect(listed.length).toBe(1);
  });
});
