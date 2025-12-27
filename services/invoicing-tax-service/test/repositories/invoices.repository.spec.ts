import { jest, describe, it, expect } from '@jest/globals';

import { InvoicesRepository } from '../../src/invoicing/repositories/invoices.repository.js';

type DbMock = {
  invoice: {
    create: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
    updateMany: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    invoice: {
      create: jest.fn(),
      findFirst: jest.fn(),
      updateMany: jest.fn(),
    },
  };
}

describe('InvoicesRepository', () => {
  it('createIssued creates an ISSUED invoice with snapshot + lines + tax lines', async () => {
    const db = createDbMock();
    db.invoice.create.mockResolvedValue({ id: 'inv1' });

    const repo = new InvoicesRepository(db as unknown as never);

    const invoiceDate = new Date('2025-12-27T00:00:00.000Z');
    const fiscalSnapshot = { orderId: 'ord1', pricingVersion: 'v1' };

    await repo.createIssued({
      tenantId: 't1',
      outletId: 'o1',
      orderId: 'ord1',
      invoiceNumber: 'INV-1',
      invoiceDate,
      country: 'SA',
      currency: 'SAR',
      subtotal: 100,
      taxTotal: 15,
      grandTotal: 115,
      fiscalSnapshot,
      lines: [{ itemNameSnapshot: 'Burger', qty: 1, unitPriceSnapshot: 100, lineTotal: 100 }],
      taxLines: [{ taxType: 'VAT', taxRate: 15, taxableAmount: 100, taxAmount: 15 }],
    });

    expect(db.invoice.create).toHaveBeenCalledWith({
      data: {
        tenantId: 't1',
        outletId: 'o1',
        orderId: 'ord1',
        invoiceNumber: 'INV-1',
        invoiceDate,
        country: 'SA',
        currency: 'SAR',
        subtotal: 100,
        taxTotal: 15,
        grandTotal: 115,
        status: 'ISSUED',
        fiscalSnapshot,
        lines: {
          create: [
            {
              itemNameSnapshot: 'Burger',
              qty: 1,
              unitPriceSnapshot: 100,
              lineTotal: 100,
            },
          ],
        },
        taxLines: {
          create: [
            {
              taxType: 'VAT',
              taxRate: 15,
              taxableAmount: 100,
              taxAmount: 15,
            },
          ],
        },
      },
    });
  });

  it('voidById throws if no ISSUED invoice is updated', async () => {
    const db = createDbMock();
    db.invoice.updateMany.mockResolvedValue({ count: 0 });

    const repo = new InvoicesRepository(db as unknown as never);

    await expect(repo.voidById({ id: 'inv1', tenantId: 't1', outletId: 'o1' })).rejects.toThrow(
      'Invoice not found or not voidable',
    );
  });
});
