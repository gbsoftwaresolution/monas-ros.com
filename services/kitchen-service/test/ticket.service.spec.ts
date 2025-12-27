/* services/kitchen-service/test/ticket.service.spec.ts */

import { ConflictException } from '@nestjs/common';

import { TicketService } from '../src/kitchen/services/ticket.service.js';

type TicketsRepo = {
  requireById: (input: {
    id: string;
    tenantId: string;
    outletId: string;
  }) => Promise<{ ticket: { id: string; status: string }; items: unknown[] }>;
  updateStatus: (input: {
    id: string;
    tenantId: string;
    outletId: string;
    status: string;
  }) => Promise<unknown>;
  list: (input: unknown) => Promise<unknown[]>;
  create: (input: unknown) => Promise<unknown>;
  findByOrderId: (input: unknown) => Promise<unknown | null>;
};

type ItemsRepo = {
  listByTicket: (input: {
    tenantId: string;
    outletId: string;
    ticketId: string;
  }) => Promise<unknown[]>;
  findById: (input: {
    tenantId: string;
    outletId: string;
    ticketId: string;
    id: string;
  }) => Promise<unknown | null>;
  updateStatus: (input: {
    tenantId: string;
    outletId: string;
    ticketId: string;
    id: string;
    status: string;
  }) => Promise<unknown>;
};

describe('TicketService (unit)', () => {
  it('rejects invalid ticket state transitions', async () => {
    const ticketsRepo: TicketsRepo = {
      requireById: async () => ({ ticket: { id: 't1', status: 'READY' }, items: [] }),
      updateStatus: async () => ({ id: 't1', status: 'IN_PROGRESS' }),
      list: async () => [],
      create: async () => ({ ticket: { id: 't1' }, items: [] }),
      findByOrderId: async () => null,
    };

    const itemsRepo: ItemsRepo = {
      listByTicket: async () => [],
      findById: async () => null,
      updateStatus: async () => ({}),
    };

    const svc = new TicketService(ticketsRepo as unknown as never, itemsRepo as unknown as never);

    await expect(
      svc.transitionTicket({
        id: 't1',
        to: 'IN_PROGRESS',
        req: {
          context: {
            auth: {
              userId: 'u1',
              tenantId: 'tenant',
              outletIds: ['outlet'],
              permissions: ['kitchen:update'],
            },
          },
        },
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
