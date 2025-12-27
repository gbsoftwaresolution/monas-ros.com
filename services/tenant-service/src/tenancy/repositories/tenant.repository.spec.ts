/* services/tenant-service/src/tenancy/repositories/tenant.repository.spec.ts */

import { jest } from '@jest/globals';

import type { Prisma } from '../../generated/prisma/index.js';
import type { DatabaseService } from '../../database/database.service.js';

import { TenantRepository } from './tenant.repository.js';

describe('TenantRepository', () => {
  it('calls prisma create/find/list/count', async () => {
    const db = {
      tenant: {
        create: jest.fn(async () => ({ id: 't1' })),
        findUnique: jest.fn(async () => ({ id: 't1' })),
        findMany: jest.fn(async () => [{ id: 't1' }]),
        count: jest.fn(async () => 1),
      },
    };

    const repo = new TenantRepository(db as unknown as DatabaseService);

    const createInput: Prisma.TenantCreateInput = {
      name: 'T',
      country: 'SA',
      currency: 'SAR',
      timezone: 'Asia/Riyadh',
      status: 'ACTIVE',
    };

    await repo.create(createInput);
    await repo.findById('t1');
    await repo.list({ skip: 0, take: 10 });
    await repo.count({});

    expect(db.tenant.create).toHaveBeenCalled();
    expect(db.tenant.findUnique).toHaveBeenCalledWith({ where: { id: 't1' } });
    expect(db.tenant.findMany).toHaveBeenCalled();
    expect(db.tenant.count).toHaveBeenCalled();
  });
});
