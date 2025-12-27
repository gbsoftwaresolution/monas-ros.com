import { jest, describe, it, expect } from '@jest/globals';

import { PaymentRefundsRepository } from '../../src/payments/repositories/payment-refunds.repository.js';

type TxMock = {
  paymentCharge: {
    findFirst: ReturnType<typeof jest.fn>;
  };
  paymentRefund: {
    create: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
    findMany: ReturnType<typeof jest.fn>;
  };
};

type DbMock = TxMock & {
  $transaction: <T>(fn: (tx: TxMock) => Promise<T>) => Promise<T>;
};

function createTxMock(): TxMock {
  return {
    paymentCharge: {
      findFirst: jest.fn(),
    },
    paymentRefund: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
  };
}

function createDbMock(): DbMock {
  const tx = createTxMock();
  return {
    ...tx,
    $transaction: async (fn) => fn(tx),
  };
}

describe('PaymentRefundsRepository', () => {
  it('createForCharge enforces tenant/outlet by checking charge->intent in tx', async () => {
    const db = createDbMock();
    db.paymentCharge.findFirst.mockResolvedValue({ id: 'pc1' });
    db.paymentRefund.create.mockResolvedValue({ id: 'pr1' });

    const repo = new PaymentRefundsRepository(db as unknown as never);

    await repo.createForCharge({
      tenantId: 't1',
      outletId: 'o1',
      paymentChargeId: 'pc1',
      amount: 5,
      currency: 'SAR',
    });

    expect(db.paymentCharge.findFirst).toHaveBeenCalledWith({
      where: { id: 'pc1', intent: { tenantId: 't1', outletId: 'o1' } },
    });

    expect(db.paymentRefund.create).toHaveBeenCalledWith({
      data: {
        paymentChargeId: 'pc1',
        amount: 5,
        currency: 'SAR',
        providerRefundId: null,
        status: 'PENDING',
      },
    });
  });

  it('findById scopes by tenant/outlet via charge->intent relation', async () => {
    const db = createDbMock();
    db.paymentRefund.findFirst.mockResolvedValue(null);

    const repo = new PaymentRefundsRepository(db as unknown as never);

    await repo.findById({ id: 'pr1', tenantId: 't1', outletId: 'o1' });

    expect(db.paymentRefund.findFirst).toHaveBeenCalledWith({
      where: { id: 'pr1', charge: { intent: { tenantId: 't1', outletId: 'o1' } } },
    });
  });
});
