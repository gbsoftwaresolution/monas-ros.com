/* services/kitchen-service/test/ticket.e2e-spec.ts */

import request from 'supertest';
import { SignJWT } from 'jose';

import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { DatabaseService } from '../src/database/database.service.js';
import { AppModule } from '../src/app.module.js';

type AuthPayload = {
  tenantId: string;
  outletIds: string[];
  permissions: string[];
};

async function signToken(input: { sub: string; payload: AuthPayload }): Promise<string> {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');

  return await new SignJWT(input.payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.sub)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(new TextEncoder().encode(secret));
}

function now(): Date {
  return new Date();
}

function uuid(prefix: string): string {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

type TicketRow = {
  id: string;
  tenantId: string;
  outletId: string;
  orderId: string;
  orderNumberSnapshot: string | null;
  status: 'NEW' | 'IN_PROGRESS' | 'READY' | 'COMPLETED' | 'CANCELED';
  notes: string | null;
  stationId: string | null;
  startedAt: Date | null;
  readyAt: Date | null;
  completedAt: Date | null;
  canceledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type ItemRow = {
  id: string;
  tenantId: string;
  outletId: string;
  ticketId: string;
  itemId: string;
  itemNameSnapshot: string;
  qty: number;
  modifiersSnapshot?: unknown;
  status: 'QUEUED' | 'COOKING' | 'READY' | 'SERVED';
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

function matchesWhere(row: Record<string, unknown>, where: Record<string, unknown>): boolean {
  for (const [k, v] of Object.entries(where)) {
    if (v && typeof v === 'object' && 'in' in (v as Record<string, unknown>)) {
      const values = (v as { in: unknown[] }).in;
      if (!values.includes(row[k])) return false;
      continue;
    }

    if (row[k] !== v) return false;
  }
  return true;
}

describe('Kitchen ticket APIs (e2e)', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    process.env.KITCHEN_INTERNAL_TOKEN = 'internal-test-token';
  });

  it('creates ticket from order (internal token), lists, transitions ticket + item', async () => {
    const tickets = new Map<string, TicketRow>();
    const items = new Map<string, ItemRow>();

    type Tx = {
      kitchenTicket: {
        create: (args: {
          data: Omit<TicketRow, 'id' | 'createdAt' | 'updatedAt'>;
        }) => Promise<TicketRow>;
        findFirst: (args: { where: Record<string, unknown> }) => Promise<TicketRow | null>;
        findMany: (args: { where: Record<string, unknown>; take?: number }) => Promise<TicketRow[]>;
        update: (args: { where: { id: string }; data: Partial<TicketRow> }) => Promise<TicketRow>;
      };
      kitchenTicketItem: {
        createMany: (args: {
          data: Array<Omit<ItemRow, 'id' | 'createdAt' | 'updatedAt'>>;
        }) => Promise<{ count: number }>;
        findMany: (args: { where: Record<string, unknown> }) => Promise<ItemRow[]>;
        findFirst: (args: { where: Record<string, unknown> }) => Promise<ItemRow | null>;
        update: (args: { where: { id: string }; data: Partial<ItemRow> }) => Promise<ItemRow>;
      };
    };

    const db: Tx & {
      $transaction: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T>;
    } = {
      $transaction: async <T>(fn: (tx: Tx) => Promise<T>): Promise<T> => fn(db),
      kitchenTicket: {
        create: async ({ data }: { data: Omit<TicketRow, 'id' | 'createdAt' | 'updatedAt'> }) => {
          const row: TicketRow = {
            id: uuid('ticket'),
            createdAt: now(),
            updatedAt: now(),
            ...data,
            startedAt: null,
            readyAt: null,
            completedAt: null,
            canceledAt: null,
          };
          tickets.set(row.id, row);
          return row;
        },
        findFirst: async ({ where }: { where: Record<string, unknown> }) => {
          for (const row of tickets.values()) {
            if (matchesWhere(row as unknown as Record<string, unknown>, where)) return row;
          }
          return null;
        },
        findMany: async ({ where, take }: { where: Record<string, unknown>; take?: number }) => {
          const all = [...tickets.values()].filter((t) =>
            matchesWhere(t as unknown as Record<string, unknown>, where),
          );
          const limited = typeof take === 'number' ? all.slice(0, take) : all;
          return limited;
        },
        update: async ({ where, data }: { where: { id: string }; data: Partial<TicketRow> }) => {
          const row = tickets.get(where.id);
          if (!row) throw new Error('not found');
          const updated: TicketRow = { ...row, ...data, updatedAt: now() } as TicketRow;
          tickets.set(where.id, updated);
          return updated;
        },
      },
      kitchenTicketItem: {
        createMany: async ({
          data,
        }: {
          data: Array<Omit<ItemRow, 'id' | 'createdAt' | 'updatedAt'>>;
        }) => {
          for (const input of data) {
            const row: ItemRow = { id: uuid('item'), createdAt: now(), updatedAt: now(), ...input };
            items.set(row.id, row);
          }
          return { count: data.length };
        },
        findMany: async ({ where }: { where: Record<string, unknown> }) => {
          return [...items.values()].filter((i) =>
            matchesWhere(i as unknown as Record<string, unknown>, where),
          );
        },
        findFirst: async ({ where }: { where: Record<string, unknown> }) => {
          for (const row of items.values()) {
            if (matchesWhere(row as unknown as Record<string, unknown>, where)) return row;
          }
          return null;
        },
        update: async ({ where, data }: { where: { id: string }; data: Partial<ItemRow> }) => {
          const row = items.get(where.id);
          if (!row) throw new Error('not found');
          const updated: ItemRow = { ...row, ...data, updatedAt: now() } as ItemRow;
          items.set(where.id, updated);
          return updated;
        },
      },
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue(db)
      .compile();

    const app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const tenantId = 'tenant_1';
    const outletId = 'outlet_1';

    // internal create
    const created = await request(app.getHttpServer())
      .post('/tickets/from-order')
      .set('x-internal-token', 'internal-test-token')
      .send({
        tenantId,
        outletId,
        orderId: 'order_1',
        orderStatus: 'PLACED',
        items: [{ itemId: 'catalog_item_1', itemNameSnapshot: 'Burger', qty: 2 }],
      })
      .expect(201);

    expect(created.body.ticket.status).toBe('NEW');
    expect(created.body.items).toHaveLength(1);
    expect(created.body.items[0].status).toBe('QUEUED');

    const ticketId = created.body.ticket.id as string;
    const ticketItemId = created.body.items[0].id as string;

    // read requires RBAC
    const viewToken = await signToken({
      sub: 'user_1',
      payload: { tenantId, outletIds: [outletId], permissions: ['kitchen:view'] },
    });

    await request(app.getHttpServer())
      .get('/tickets')
      .set('authorization', `Bearer ${viewToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.items).toHaveLength(1);
      });

    const noPermToken = await signToken({
      sub: 'user_2',
      payload: { tenantId, outletIds: [outletId], permissions: [] },
    });

    await request(app.getHttpServer())
      .get('/tickets')
      .set('authorization', `Bearer ${noPermToken}`)
      .expect(403);

    const updateToken = await signToken({
      sub: 'chef_1',
      payload: { tenantId, outletIds: [outletId], permissions: ['kitchen:update', 'kitchen:view'] },
    });

    // item transitions
    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/items/${ticketItemId}/start`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(201);

    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/items/${ticketItemId}/ready`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(201);

    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/items/${ticketItemId}/serve`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(201);

    // item cannot regress
    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/items/${ticketItemId}/start`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(409);

    // ticket transitions
    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/start`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(201);

    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/ready`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(201);

    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/complete`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(201);

    // ticket terminal state cannot regress
    await request(app.getHttpServer())
      .post(`/tickets/${ticketId}/cancel`)
      .set('authorization', `Bearer ${updateToken}`)
      .expect(409);

    await app.close();
  });
});
