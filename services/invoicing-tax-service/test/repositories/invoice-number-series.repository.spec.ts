import { jest, describe, it, expect } from '@jest/globals';

import { InvoiceNumberSeriesRepository } from '../../src/invoicing/repositories/invoice-number-series.repository.js';

type SeriesUpsertArgs = {
  where: {
    tenantId_outletId_country_fiscalYear_prefix: {
      tenantId: string;
      outletId: string;
      country: string;
      fiscalYear: number;
      prefix: string;
    };
  };
  create: {
    tenantId: string;
    outletId: string;
    country: string;
    fiscalYear: number;
    prefix: string;
    nextNumber: number;
  };
  update: Record<string, never>;
};

type TxMock = {
  invoiceNumberSeries: {
    upsert: ReturnType<typeof jest.fn>;
    update: ReturnType<typeof jest.fn>;
  };
};

type DbMock = TxMock & {
  $transaction: ReturnType<typeof jest.fn>;
};

function createDbMock(): DbMock {
  const tx: TxMock = {
    invoiceNumberSeries: {
      upsert: jest.fn(),
      update: jest.fn(),
    },
  };

  return {
    ...tx,
    $transaction: jest.fn(async (fn: (t: TxMock) => Promise<unknown>) => await fn(tx)),
  };
}

describe('InvoiceNumberSeriesRepository', () => {
  it('upsertSeries uses composite unique key', async () => {
    const db = createDbMock();
    db.invoiceNumberSeries.upsert.mockResolvedValue({ id: 's1' });

    const repo = new InvoiceNumberSeriesRepository(db as unknown as never);

    await repo.upsertSeries({
      tenantId: 't1',
      outletId: 'o1',
      country: 'SA',
      fiscalYear: 2025,
      prefix: 'INV-',
    });

    const args = db.invoiceNumberSeries.upsert.mock.calls[0]?.[0] as SeriesUpsertArgs;
    expect(args.where.tenantId_outletId_country_fiscalYear_prefix).toEqual({
      tenantId: 't1',
      outletId: 'o1',
      country: 'SA',
      fiscalYear: 2025,
      prefix: 'INV-',
    });
  });

  it('allocateNextInvoiceNumber increments nextNumber in a transaction', async () => {
    const db = createDbMock();
    db.invoiceNumberSeries.upsert.mockResolvedValue({ id: 's1', prefix: 'INV-', nextNumber: 7 });
    db.invoiceNumberSeries.update.mockResolvedValue({ id: 's1' });

    const repo = new InvoiceNumberSeriesRepository(db as unknown as never);

    const out = await repo.allocateNextInvoiceNumber({
      tenantId: 't1',
      outletId: 'o1',
      country: 'SA',
      fiscalYear: 2025,
      prefix: 'INV-',
    });

    expect(db.$transaction).toHaveBeenCalledTimes(1);
    expect(db.invoiceNumberSeries.update).toHaveBeenCalledWith({
      where: { id: 's1' },
      data: { nextNumber: { increment: 1 } },
    });
    expect(out).toEqual({ invoiceNumber: 'INV-7', sequence: 7 });
  });
});
