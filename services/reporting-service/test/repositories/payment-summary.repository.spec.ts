import { jest, describe, it, expect } from '@jest/globals';

import { PaymentSummaryRepository } from '../../src/reporting/repositories/payment-summary.repository.js';

type DbMock = {
  paymentSummary: {
    upsert: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    paymentSummary: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
  };
}

describe('PaymentSummaryRepository', () => {
  it('upsertByKey uses composite unique key', async () => {
    const db = createDbMock();
    db.paymentSummary.upsert.mockResolvedValue({ id: 'p1' });

    const repo = new PaymentSummaryRepository(db as unknown as never);

    await repo.upsertByKey({
      tenantId: 't1',
      outletId: 'o1',
      businessDate: new Date('2025-12-27'),
      channel: 'POS' as never,
      provider: 'stripe',
      method: 'card',
      capturedAmount: 1000,
      refundedAmount: 0,
    });

    expect(db.paymentSummary.upsert).toHaveBeenCalledWith({
      where: {
        tenantId_outletId_businessDate_channel_provider_method: {
          tenantId: 't1',
          outletId: 'o1',
          businessDate: new Date('2025-12-27'),
          channel: 'POS',
          provider: 'stripe',
          method: 'card',
        },
      },
      create: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: new Date('2025-12-27'),
        channel: 'POS',
        provider: 'stripe',
        method: 'card',
        capturedAmount: 1000,
        refundedAmount: 0,
      },
      update: {
        capturedAmount: 1000,
        refundedAmount: 0,
      },
    });
  });

  it('findRange scopes and allows filtering', async () => {
    const db = createDbMock();
    db.paymentSummary.findMany.mockResolvedValue([]);

    const repo = new PaymentSummaryRepository(db as unknown as never);

    await repo.findRange({
      tenantId: 't1',
      outletId: 'o1',
      fromBusinessDate: new Date('2025-12-01'),
      toBusinessDate: new Date('2025-12-31'),
      channel: 'ONLINE' as never,
      provider: 'stripe',
      method: 'card',
    });

    expect(db.paymentSummary.findMany).toHaveBeenCalledWith({
      where: {
        tenantId: 't1',
        outletId: 'o1',
        businessDate: { gte: new Date('2025-12-01'), lte: new Date('2025-12-31') },
        channel: 'ONLINE',
        provider: 'stripe',
        method: 'card',
      },
      orderBy: [{ businessDate: 'asc' }, { capturedAmount: 'desc' }],
    });
  });
});
