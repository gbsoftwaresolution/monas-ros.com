/* services/kitchen-service/test/repositories/kitchen-ticket-items.repository.spec.ts */

import { Test } from '@nestjs/testing';

import { NotFoundException } from '@nestjs/common';

import { DatabaseService } from '../../src/database/database.service.js';
import { KitchenTicketItemsRepository } from '../../src/kitchen/repositories/kitchen-ticket-items.repository.js';

describe('KitchenTicketItemsRepository', () => {
  it('lists items by ticket scoped by tenant/outlet', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [KitchenTicketItemsRepository, DatabaseService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        kitchenTicketItem: {
          findMany: async () => [{ id: 'kti1', ticketId: 'kt1' }],
        },
      })
      .compile();

    const repo = moduleRef.get(KitchenTicketItemsRepository);
    const items = await repo.listByTicket({ tenantId: 't1', outletId: 'out1', ticketId: 'kt1' });
    expect(items.length).toBe(1);
  });

  it('throws 404 when updating missing item', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [KitchenTicketItemsRepository, DatabaseService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        kitchenTicketItem: {
          findFirst: async () => null,
        },
      })
      .compile();

    const repo = moduleRef.get(KitchenTicketItemsRepository);

    await expect(
      repo.updateStatus({
        tenantId: 't1',
        outletId: 'out1',
        ticketId: 'kt1',
        id: 'x',
        status: 'READY',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates item status', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [KitchenTicketItemsRepository, DatabaseService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        kitchenTicketItem: {
          findFirst: async () => ({ id: 'kti1' }),
          update: async ({ data }: { data: Record<string, unknown> }) => ({ id: 'kti1', ...data }),
        },
      })
      .compile();

    const repo = moduleRef.get(KitchenTicketItemsRepository);

    const updated = await repo.updateStatus({
      tenantId: 't1',
      outletId: 'out1',
      ticketId: 'kt1',
      id: 'kti1',
      status: 'READY',
    });
    expect(updated.status).toBe('READY');
  });
});
