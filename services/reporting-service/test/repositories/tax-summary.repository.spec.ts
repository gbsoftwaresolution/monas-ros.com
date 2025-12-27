import { jest, describe, it, expect } from '@jest/globals';

import { TaxSummaryRepository } from '../../src/reporting/repositories/tax-summary.repository.js';

type DbMock = {
  taxSummary: {
    upsert: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    taxSummary: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
  };
}

describe('TaxSummaryRepository', () => {
  it('upsertByKey uses composite unique key', async () => {
    const db = createDbMock();
    db.taxSummary.upsert.mockResolvedValue({ id: 't1' });

    const repo = new TaxSummaryRepository(db as unknown as never);

    await repo.upsertByKey({
      tenantId: 'tenant',
      outletId: 'outlet',
      businessDate: new Date('2025-12-27'),
      channel: 'POS' as never,
      taxType: 'VAT' as never,
      taxRate: '5.00',
      taxableAmount: 1000,
      taxAmount: 50,
    });

    expect(db.taxSummary.upsert).toHaveBeenCalledWith({
      where: {
        tenantId_outletId_businessDate_channel_taxType_taxRate: {
          tenantId: 'tenant',
          outletId: 'outlet',
          businessDate: new Date('2025-12-27'),
          channel: 'POS',
          taxType: 'VAT',
          taxRate: '5.00',
        },
      },
      create: {
        tenantId: 'tenant',
        outletId: 'outlet',
        businessDate: new Date('2025-12-27'),
        channel: 'POS',
        taxType: 'VAT',
        taxRate: '5.00',
        taxableAmount: 1000,
        taxAmount: 50,
      },
      update: {
        taxableAmount: 1000,
        taxAmount: 50,
      },
    });
  });

  it('findRange scopes by tenantId+outletId and allows filtering', async () => {
    const db = createDbMock();
    db.taxSummary.findMany.mockResolvedValue([]);

    const repo = new TaxSummaryRepository(db as unknown as never);

    await repo.findRange({
      tenantId: 'tenant',
      outletId: 'outlet',
      fromBusinessDate: new Date('2025-12-01'),
      toBusinessDate: new Date('2025-12-31'),
      channel: 'KIOSK' as never,
      taxType: 'GST' as never,
    });

    expect(db.taxSummary.findMany).toHaveBeenCalledWith({
      where: {
        tenantId: 'tenant',
        outletId: 'outlet',
        businessDate: { gte: new Date('2025-12-01'), lte: new Date('2025-12-31') },
        channel: 'KIOSK',
        taxType: 'GST',
      },
      orderBy: [{ businessDate: 'asc' }, { taxAmount: 'desc' }],
    });
  });
});
