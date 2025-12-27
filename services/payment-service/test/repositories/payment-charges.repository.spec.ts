import { jest, describe, it, expect } from '@jest/globals';

import { PaymentChargesRepository } from '../../src/payments/repositories/payment-charges.repository.js';

type TxMock = {
  paymentIntent: {
    findFirst: ReturnType<typeof jest.fn>;
  };
  paymentCharge: {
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
    paymentIntent: {
      findFirst: jest.fn(),
    },
    paymentCharge: {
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

describe('PaymentChargesRepository', () => {
  it('createForIntent enforces tenant/outlet by checking intent in tx', async () => {
    const db = createDbMock();
    db.paymentIntent.findFirst.mockResolvedValue({ id: 'pi1' });
    db.paymentCharge.create.mockResolvedValue({ id: 'pc1' });

    const repo = new PaymentChargesRepository(db as unknown as never);

    await repo.createForIntent({
      tenantId: 't1',
      outletId: 'o1',
      paymentIntentId: 'pi1',
      amount: 10,
      currency: 'SAR',
    });

    expect(db.paymentIntent.findFirst).toHaveBeenCalledWith({
      where: { id: 'pi1', tenantId: 't1', outletId: 'o1' },
    });
    expect(db.paymentCharge.create).toHaveBeenCalledWith({
      data: {
        paymentIntentId: 'pi1',
        amount: 10,
        currency: 'SAR',
        providerChargeId: null,
        status: 'AUTHORIZED',
      },
    });
  });

  it('findById scopes by tenant/outlet via intent relation', async () => {
    const db = createDbMock();
    db.paymentCharge.findFirst.mockResolvedValue(null);

    const repo = new PaymentChargesRepository(db as unknown as never);

    await repo.findById({ id: 'pc1', tenantId: 't1', outletId: 'o1' });

    expect(db.paymentCharge.findFirst).toHaveBeenCalledWith({
      where: { id: 'pc1', intent: { tenantId: 't1', outletId: 'o1' } },
    });
  });
});
