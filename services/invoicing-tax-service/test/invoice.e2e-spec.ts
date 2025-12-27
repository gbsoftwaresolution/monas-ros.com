import request from 'supertest';
import { Test } from '@nestjs/testing';
import { SignJWT } from 'jose';

import { AppModule } from '../src/app.module.js';
import { DatabaseService } from '../src/database/database.service.js';
import {
  OrderServiceClient,
  type OrderBundle,
} from '../src/invoicing/clients/order-service.client.js';
import { AuditServiceClient } from '../src/invoicing/clients/audit-service.client.js';

type JwtInput = {
  sub: string;
  tenantId: string;
  outletIds: string[];
  permissions: string[];
};

async function makeJwt(input: JwtInput): Promise<string> {
  const secret = process.env.JWT_SECRET ?? 'test-secret';
  return await new SignJWT({
    tenantId: input.tenantId,
    outletIds: input.outletIds,
    permissions: input.permissions,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.sub)
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(new TextEncoder().encode(secret));
}

class FakeAuditClient extends AuditServiceClient {
  public events: Array<{ action: string; resourceId: string }> = [];

  override async emit(input: {
    tenantId: string;
    actorUserId: string;
    action: 'invoice.issued' | 'invoice.voided';
    resourceId: string;
    payload: unknown;
  }): Promise<void> {
    void input.tenantId;
    void input.actorUserId;
    void input.payload;
    this.events.push({ action: input.action, resourceId: input.resourceId });
  }
}

type InvoiceRow = {
  id: string;
  tenantId: string;
  outletId: string;
  orderId: string;
  invoiceNumber: string;
  invoiceDate: Date;
  country: string;
  currency: string;
  subtotal: string;
  taxTotal: string;
  grandTotal: string;
  status: 'ISSUED' | 'VOIDED';
  fiscalSnapshot: unknown;
  createdAt: Date;
  updatedAt: Date;
};

type InvoiceLineRow = {
  id: string;
  invoiceId: string;
  itemNameSnapshot: string;
  qty: string;
  unitPriceSnapshot: string;
  lineTotal: string;
};

type InvoiceTaxLineRow = {
  id: string;
  invoiceId: string;
  taxType: 'VAT' | 'GST';
  taxRate: string;
  taxableAmount: string;
  taxAmount: string;
};

type SeriesRow = {
  id: string;
  tenantId: string;
  outletId: string;
  country: string;
  fiscalYear: number;
  prefix: string;
  nextNumber: number;
};

type InvoiceIssueIdempotencyKeyRow = {
  id: string;
  tenantId: string;
  outletId: string;
  route: string;
  key: string;
  orderId: string;
  invoiceId: string;
  createdAt: Date;
};

type InvoiceWhere = Partial<
  Pick<InvoiceRow, 'id' | 'tenantId' | 'outletId' | 'orderId' | 'status'>
>;
type InvoiceFindFirstArgs = { where?: InvoiceWhere; orderBy?: { createdAt?: 'asc' | 'desc' } };
type InvoiceDateWhere = { gte?: Date; lte?: Date };
type InvoiceFindManyArgs = {
  where: { tenantId: string; outletId: string; invoiceDate?: InvoiceDateWhere };
  orderBy?: { invoiceDate?: 'asc' | 'desc' };
};
type InvoiceCreateArgs = {
  data: {
    tenantId: string;
    outletId: string;
    orderId: string;
    invoiceNumber: string;
    invoiceDate: Date;
    country: string;
    currency: string;
    subtotal: string | number;
    taxTotal: string | number;
    grandTotal: string | number;
    status: 'ISSUED' | 'VOIDED';
    fiscalSnapshot: unknown;
    lines?: {
      create: Array<{
        itemNameSnapshot: string;
        qty: string | number;
        unitPriceSnapshot: string | number;
        lineTotal: string | number;
      }>;
    };
    taxLines?: {
      create: Array<{
        taxType: 'VAT' | 'GST';
        taxRate: string | number;
        taxableAmount: string | number;
        taxAmount: string | number;
      }>;
    };
  };
};
type InvoiceUpdateManyArgs = {
  where: { id: string; tenantId: string; outletId: string; status: 'ISSUED' };
  data: { status: 'VOIDED' };
};

type InvoiceLineFindManyArgs = { where: { invoiceId: string }; orderBy?: { id?: 'asc' | 'desc' } };
type InvoiceTaxLineFindManyArgs = {
  where: { invoiceId: string };
  orderBy?: { id?: 'asc' | 'desc' };
};

type SeriesKey = {
  tenantId: string;
  outletId: string;
  country: string;
  fiscalYear: number;
  prefix: string;
};
type SeriesUpsertArgs = {
  where: { tenantId_outletId_country_fiscalYear_prefix: SeriesKey };
  create: SeriesKey & { nextNumber: number };
  update: Record<string, never>;
};
type SeriesUpdateArgs = { where: { id: string }; data: { nextNumber?: { increment: number } } };

function uuidLike(prefix: string, n: number): string {
  return `${prefix}-${n}`;
}

class InMemoryDb {
  private invSeq = 0;
  private lineSeq = 0;
  private taxSeq = 0;
  private seriesSeq = 0;

  public invoices: InvoiceRow[] = [];
  public lines: InvoiceLineRow[] = [];
  public taxLines: InvoiceTaxLineRow[] = [];
  public series: SeriesRow[] = [];
  public issueKeys: InvoiceIssueIdempotencyKeyRow[] = [];

  async $transaction<T>(fn: (tx: this) => Promise<T>): Promise<T> {
    const snapshot = structuredClone({
      invSeq: this.invSeq,
      lineSeq: this.lineSeq,
      taxSeq: this.taxSeq,
      seriesSeq: this.seriesSeq,
      invoices: this.invoices,
      lines: this.lines,
      taxLines: this.taxLines,
      series: this.series,
      issueKeys: this.issueKeys,
    });

    try {
      return await fn(this);
    } catch (err) {
      this.invSeq = snapshot.invSeq;
      this.lineSeq = snapshot.lineSeq;
      this.taxSeq = snapshot.taxSeq;
      this.seriesSeq = snapshot.seriesSeq;
      this.invoices = snapshot.invoices;
      this.lines = snapshot.lines;
      this.taxLines = snapshot.taxLines;
      this.series = snapshot.series;
      this.issueKeys = snapshot.issueKeys;
      throw err;
    }
  }

  public invoice = {
    findFirst: async (args: InvoiceFindFirstArgs): Promise<InvoiceRow | null> => {
      const where: InvoiceWhere = args.where ?? {};
      const matches = this.invoices.filter((i) => {
        if (where.id && i.id !== where.id) return false;
        if (where.tenantId && i.tenantId !== where.tenantId) return false;
        if (where.outletId && i.outletId !== where.outletId) return false;
        if (where.orderId && i.orderId !== where.orderId) return false;
        if (where.status && i.status !== where.status) return false;
        return true;
      });
      if (!matches.length) return null;
      const orderBy = args.orderBy;
      if (orderBy?.createdAt === 'desc') {
        matches.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      return matches[0] ?? null;
    },

    findMany: async (args: InvoiceFindManyArgs): Promise<InvoiceRow[]> => {
      const where = args.where;
      let out = this.invoices.filter((i) => {
        if (i.tenantId !== where.tenantId) return false;
        if (i.outletId !== where.outletId) return false;

        if (where.invoiceDate) {
          const gte = where.invoiceDate.gte;
          const lte = where.invoiceDate.lte;
          if (gte && i.invoiceDate < gte) return false;
          if (lte && i.invoiceDate > lte) return false;
        }

        return true;
      });

      if (args.orderBy?.invoiceDate === 'desc') {
        out = out.sort((a, b) => b.invoiceDate.getTime() - a.invoiceDate.getTime());
      }

      return out;
    },

    create: async (args: InvoiceCreateArgs): Promise<InvoiceRow> => {
      const data = args.data;

      // Unique (tenantId, outletId, orderId)
      if (
        this.invoices.some(
          (i) =>
            i.tenantId === data.tenantId &&
            i.outletId === data.outletId &&
            i.orderId === data.orderId,
        )
      ) {
        throw new Error('Unique constraint failed: invoices_tenantId_outletId_orderId_key');
      }

      // Unique (tenantId, outletId, invoiceNumber)
      if (
        this.invoices.some(
          (i) =>
            i.tenantId === data.tenantId &&
            i.outletId === data.outletId &&
            i.invoiceNumber === data.invoiceNumber,
        )
      ) {
        throw new Error('Unique constraint failed: invoices_tenantId_outletId_invoiceNumber_key');
      }

      const now = new Date();
      const invoice: InvoiceRow = {
        id: uuidLike('inv', ++this.invSeq),
        tenantId: data.tenantId,
        outletId: data.outletId,
        orderId: data.orderId,
        invoiceNumber: data.invoiceNumber,
        invoiceDate: data.invoiceDate,
        country: data.country,
        currency: data.currency,
        subtotal: String(data.subtotal),
        taxTotal: String(data.taxTotal),
        grandTotal: String(data.grandTotal),
        status: data.status,
        fiscalSnapshot: data.fiscalSnapshot,
        createdAt: now,
        updatedAt: now,
      };

      this.invoices.push(invoice);

      for (const l of data.lines?.create ?? []) {
        this.lines.push({
          id: uuidLike('line', ++this.lineSeq),
          invoiceId: invoice.id,
          itemNameSnapshot: l.itemNameSnapshot,
          qty: String(l.qty),
          unitPriceSnapshot: String(l.unitPriceSnapshot),
          lineTotal: String(l.lineTotal),
        });
      }

      for (const t of data.taxLines?.create ?? []) {
        this.taxLines.push({
          id: uuidLike('tax', ++this.taxSeq),
          invoiceId: invoice.id,
          taxType: t.taxType,
          taxRate: String(t.taxRate),
          taxableAmount: String(t.taxableAmount),
          taxAmount: String(t.taxAmount),
        });
      }

      return invoice;
    },

    updateMany: async (args: InvoiceUpdateManyArgs): Promise<{ count: number }> => {
      const where = args.where;
      const data = args.data;

      const target = this.invoices.find(
        (i) =>
          i.id === where.id &&
          i.tenantId === where.tenantId &&
          i.outletId === where.outletId &&
          i.status === where.status,
      );

      if (!target) return { count: 0 };

      target.status = data.status;
      target.updatedAt = new Date();
      return { count: 1 };
    },
  };

  public invoiceLine = {
    findMany: async (args: InvoiceLineFindManyArgs): Promise<InvoiceLineRow[]> => {
      const invoiceId = args.where.invoiceId;
      const out = this.lines.filter((l) => l.invoiceId === invoiceId);
      return out.sort((a, b) => a.id.localeCompare(b.id));
    },
  };

  public invoiceTaxLine = {
    findMany: async (args: InvoiceTaxLineFindManyArgs): Promise<InvoiceTaxLineRow[]> => {
      const invoiceId = args.where.invoiceId;
      const out = this.taxLines.filter((t) => t.invoiceId === invoiceId);
      return out.sort((a, b) => a.id.localeCompare(b.id));
    },
  };

  public invoiceNumberSeries = {
    upsert: async (args: SeriesUpsertArgs): Promise<SeriesRow> => {
      const key = args.where.tenantId_outletId_country_fiscalYear_prefix;
      const existing = this.series.find(
        (s) =>
          s.tenantId === key.tenantId &&
          s.outletId === key.outletId &&
          s.country === key.country &&
          s.fiscalYear === key.fiscalYear &&
          s.prefix === key.prefix,
      );

      if (existing) return existing;

      const created: SeriesRow = {
        id: uuidLike('series', ++this.seriesSeq),
        tenantId: args.create.tenantId,
        outletId: args.create.outletId,
        country: args.create.country,
        fiscalYear: args.create.fiscalYear,
        prefix: args.create.prefix,
        nextNumber: args.create.nextNumber,
      };

      this.series.push(created);
      return created;
    },

    update: async (args: SeriesUpdateArgs): Promise<SeriesRow> => {
      const id = args.where.id;
      const s = this.series.find((x) => x.id === id);
      if (!s) throw new Error('Series not found');

      if (args.data.nextNumber?.increment) {
        s.nextNumber += args.data.nextNumber.increment;
      }

      return s;
    },
  };

  public invoiceIssueIdempotencyKey = {
    findFirst: async (args: {
      where: Partial<Pick<InvoiceIssueIdempotencyKeyRow, 'id' | 'tenantId' | 'outletId' | 'route'>>;
    }): Promise<InvoiceIssueIdempotencyKeyRow | null> => {
      const where = args.where;
      const found = this.issueKeys.find(
        (k) =>
          (where.id ? k.id === where.id : true) &&
          (where.tenantId ? k.tenantId === where.tenantId : true) &&
          (where.outletId ? k.outletId === where.outletId : true) &&
          (where.route ? k.route === where.route : true),
      );
      return found ?? null;
    },

    create: async (args: {
      data: Omit<InvoiceIssueIdempotencyKeyRow, 'createdAt'>;
    }): Promise<InvoiceIssueIdempotencyKeyRow> => {
      const data = args.data;

      if (this.issueKeys.some((k) => k.id === data.id)) {
        throw new Error('Unique constraint failed: invoice_issue_idempotency_keys_pkey');
      }
      if (
        this.issueKeys.some(
          (k) =>
            k.tenantId === data.tenantId &&
            k.outletId === data.outletId &&
            k.route === data.route &&
            k.key === data.key,
        )
      ) {
        throw new Error(
          'Unique constraint failed: invoice_issue_idempotency_keys_tenantId_outletId_route_key_key',
        );
      }

      const row: InvoiceIssueIdempotencyKeyRow = { ...data, createdAt: new Date() };
      this.issueKeys.push(row);
      return row;
    },
  };
}

describe('invoice issuance APIs (e2e)', () => {
  it('issues invoice, idempotent replay, void, get, list', async () => {
    process.env.JWT_SECRET = 'test-secret';
    process.env.DEFAULT_COUNTRY = 'SA';
    process.env.INVOICE_PREFIX = 'INV-';
    process.env.TAX_REGIME = 'VAT';
    process.env.VAT_RATE_PERCENT = '5.00';
    process.env.VAT_PRICE_INCLUDES_TAX = 'false';

    const fakePaidOrder: OrderBundle = {
      order: {
        id: 'ord-1',
        status: 'PAID',
        currency: 'SAR',
        subtotal: '100.00',
        taxTotal: '0.00',
        grandTotal: '100.00',
        paidAt: new Date().toISOString(),
      },
      lines: [
        {
          id: 'ol-1',
          itemNameSnapshot: 'Burger',
          qty: '1.000',
          unitPriceSnapshot: '100.00',
        },
      ],
      discounts: [],
    };

    const db = new InMemoryDb();
    const audit = new FakeAuditClient();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue(db)
      .overrideProvider(OrderServiceClient)
      .useValue({
        getOrderBundle: async () => fakePaidOrder,
      })
      .overrideProvider(AuditServiceClient)
      .useValue(audit)
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const jwtIssue = await makeJwt({
      sub: 'u1',
      tenantId: 't1',
      outletIds: ['o1'],
      permissions: ['invoice:issue', 'invoice:view', 'invoice:void'],
    });

    // Issue (with Idempotency-Key)
    const issued = await request(app.getHttpServer())
      .post('/invoices/issue')
      .set('Authorization', `Bearer ${jwtIssue}`)
      .set('Idempotency-Key', 'k-1')
      .send({ orderId: 'ord-1' })
      .expect(201);

    expect(issued.body.invoice.orderId).toBe('ord-1');
    expect(issued.body.invoice.status).toBe('ISSUED');
    expect(issued.body.invoice.invoiceNumber).toBe('INV-1');

    // Idempotent replay (same key)
    const replay = await request(app.getHttpServer())
      .post('/invoices/issue')
      .set('Authorization', `Bearer ${jwtIssue}`)
      .set('Idempotency-Key', 'k-1')
      .send({ orderId: 'ord-1' })
      .expect(201);
    // Key reuse with different orderId -> 409
    await request(app.getHttpServer())
      .post('/invoices/issue')
      .set('Authorization', `Bearer ${jwtIssue}`)
      .set('Idempotency-Key', 'k-1')
      .send({ orderId: 'ord-2' })
      .expect(409);

    expect(replay.body.invoice.id).toBe(issued.body.invoice.id);
    expect(replay.body.invoice.invoiceNumber).toBe('INV-1');

    // Idempotent replay should not consume a new sequence number.
    expect(db.series.length).toBe(1);
    expect(db.series[0]?.nextNumber).toBe(2);

    // Issue a second invoice for a different order -> sequential, no gaps.
    const fakePaidOrder2: OrderBundle = {
      order: {
        id: 'ord-2',
        status: 'PAID',
        currency: 'SAR',
        subtotal: '50.00',
        taxTotal: '0.00',
        grandTotal: '50.00',
        paidAt: new Date().toISOString(),
      },
      lines: [
        {
          id: 'ol-2',
          itemNameSnapshot: 'Fries',
          qty: '1.000',
          unitPriceSnapshot: '50.00',
        },
      ],
      discounts: [],
    };

    // Switch order-service stub to ord-2 for next request.
    await moduleRef.select(AppModule).get(OrderServiceClient, { strict: false }).getOrderBundle;
    // Override via app container: easiest is to mutate the provider we supplied.
    const orderProvider = moduleRef.get<{ getOrderBundle: () => Promise<OrderBundle> }>(
      OrderServiceClient,
    );
    orderProvider.getOrderBundle = async () => fakePaidOrder2;

    const issued2 = await request(app.getHttpServer())
      .post('/invoices/issue')
      .set('Authorization', `Bearer ${jwtIssue}`)
      .set('Idempotency-Key', 'k-2')
      .send({ orderId: 'ord-2' })
      .expect(201);

    expect(issued2.body.invoice.invoiceNumber).toBe('INV-2');

    // Get
    await request(app.getHttpServer())
      .get(`/invoices/${issued.body.invoice.id}`)
      .set('Authorization', `Bearer ${jwtIssue}`)
      .expect(200);

    // List
    const list = await request(app.getHttpServer())
      .get('/invoices')
      .set('Authorization', `Bearer ${jwtIssue}`)
      .expect(200);

    expect(Array.isArray(list.body.items)).toBe(true);
    expect(list.body.items.length).toBe(2);

    // Void
    const voided = await request(app.getHttpServer())
      .post(`/invoices/${issued.body.invoice.id}/void`)
      .set('Authorization', `Bearer ${jwtIssue}`)
      .send({ reason: 'Customer requested cancellation' })
      .expect(201);

    expect(voided.body.invoice.status).toBe('VOIDED');

    // Audit hooks were called
    expect(audit.events.map((e) => e.action)).toEqual([
      'invoice.issued',
      'invoice.issued',
      'invoice.voided',
    ]);

    await app.close();
  });

  it('denies missing permission', async () => {
    process.env.JWT_SECRET = 'test-secret';

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue(new InMemoryDb())
      .overrideProvider(OrderServiceClient)
      .useValue({
        getOrderBundle: async () => ({
          order: {
            id: 'ord-2',
            status: 'PAID',
            currency: 'SAR',
            subtotal: '0',
            taxTotal: '0',
            grandTotal: '0',
          },
          lines: [],
          discounts: [],
        }),
      })
      .overrideProvider(AuditServiceClient)
      .useValue(new FakeAuditClient())
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const jwt = await makeJwt({
      sub: 'u1',
      tenantId: 't1',
      outletIds: ['o1'],
      permissions: ['invoice:view'],
    });

    await request(app.getHttpServer())
      .post('/invoices/issue')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ orderId: 'ord-2' })
      .expect(403);

    await app.close();
  });
});
