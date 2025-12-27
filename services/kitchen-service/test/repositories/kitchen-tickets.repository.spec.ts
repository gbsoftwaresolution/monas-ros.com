/* services/kitchen-service/test/repositories/kitchen-tickets.repository.spec.ts */

import { Test } from '@nestjs/testing';

import { DatabaseService } from '../../src/database/database.service.js';
import { KitchenTicketsRepository } from '../../src/kitchen/repositories/kitchen-tickets.repository.js';

type PrismaCreateArgs<T> = { data: T };
type Tx = {
  kitchenTicket: {
    create: (args: PrismaCreateArgs<Record<string, unknown>>) => Promise<Record<string, unknown>>;
    findFirst: (args: { where: Record<string, unknown> }) => Promise<Record<string, unknown>>;
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
  };
  kitchenTicketItem: {
    createMany: (args: { data: Array<Record<string, unknown>> }) => Promise<{ count: number }>;
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
  };
};

describe('KitchenTicketsRepository', () => {
  it('creates a ticket with items and reads it back scoped', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [KitchenTicketsRepository, DatabaseService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        $transaction: async <T>(fn: (tx: Tx) => Promise<T>): Promise<T> =>
          await fn({
            kitchenTicket: {
              create: async ({ data }: PrismaCreateArgs<Record<string, unknown>>) => ({
                id: 'kt1',
                ...data,
              }),
              findFirst: async ({ where }: { where: Record<string, unknown> }) => ({
                id: where.id,
                ...where,
                status: 'NEW',
              }),
              findMany: async () => [{ id: 'kt1' }],
            },
            kitchenTicketItem: {
              createMany: async () => ({ count: 2 }),
              findMany: async () => [
                { id: 'kti1', ticketId: 'kt1', sortOrder: 0 },
                { id: 'kti2', ticketId: 'kt1', sortOrder: 1 },
              ],
            },
          }),
        kitchenTicket: {
          findFirst: async ({ where }: { where: Record<string, unknown> }) => ({
            id: where.id,
            ...where,
            status: 'NEW',
          }),
          findMany: async () => [{ id: 'kt1' }],
        },
        kitchenTicketItem: {
          findMany: async () => [
            { id: 'kti1', ticketId: 'kt1', sortOrder: 0 },
            { id: 'kti2', ticketId: 'kt1', sortOrder: 1 },
          ],
        },
      })
      .compile();

    const repo = moduleRef.get(KitchenTicketsRepository);

    const created = await repo.create({
      tenantId: 't1',
      outletId: 'out1',
      orderId: 'order1',
      orderNumberSnapshot: '42',
      notes: null,
      stationId: null,
      items: [
        {
          itemId: 'i1',
          itemNameSnapshot: 'Burger',
          qty: 1,
          modifiersSnapshot: { noOnion: true },
          sortOrder: 0,
        },
        { itemId: 'i2', itemNameSnapshot: 'Fries', qty: 1, modifiersSnapshot: null, sortOrder: 1 },
      ],
    });

    expect(created.ticket.id).toBe('kt1');
    expect(created.items.length).toBe(2);

    const found = await repo.findById({ id: 'kt1', tenantId: 't1', outletId: 'out1' });
    expect(found?.ticket.id).toBe('kt1');
    expect(found?.items.length).toBe(2);
  });

  it('lists tickets with optional status filter', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [KitchenTicketsRepository, DatabaseService],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        kitchenTicket: {
          findMany: async ({ where }: { where: Record<string, unknown> }) => [
            { id: 'kt1', ...where },
          ],
        },
      })
      .compile();

    const repo = moduleRef.get(KitchenTicketsRepository);

    const all = await repo.list({ tenantId: 't1', outletId: 'out1' });
    expect(all.length).toBe(1);

    const filtered = await repo.list({ tenantId: 't1', outletId: 'out1', status: 'READY' });
    expect(filtered.length).toBe(1);
  });
});
