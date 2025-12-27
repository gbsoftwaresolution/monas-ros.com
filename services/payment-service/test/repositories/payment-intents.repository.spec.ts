import { jest, describe, it, expect } from '@jest/globals';

import { PaymentIntentsRepository } from '../../src/payments/repositories/payment-intents.repository.js';

type DbMock = {
  paymentIntent: {
    create: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
    updateMany: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    paymentIntent: {
      create: jest.fn(),
      findFirst: jest.fn(),
      updateMany: jest.fn(),
    },
  };
}

describe('PaymentIntentsRepository', () => {
  it('create defaults status to CREATED and nulls optional providerIntentId', async () => {
    const db = createDbMock();
    db.paymentIntent.create.mockResolvedValue({ id: 'pi1' });

    const repo = new PaymentIntentsRepository(db as unknown as never);

    await repo.create({
      tenantId: 't1',
      outletId: 'o1',
      orderId: 'ord1',
      amount: 12.34,
      currency: 'SAR',
      provider: 'stripe',
    });

    expect(db.paymentIntent.create).toHaveBeenCalledWith({
      data: {
        tenantId: 't1',
        outletId: 'o1',
        orderId: 'ord1',
        amount: 12.34,
        currency: 'SAR',
        status: 'CREATED',
        provider: 'stripe',
        providerIntentId: null,
      },
    });
  });

  it('findById scopes by tenantId+outletId+id', async () => {
    const db = createDbMock();
    db.paymentIntent.findFirst.mockResolvedValue(null);

    const repo = new PaymentIntentsRepository(db as unknown as never);

    await repo.findById({ id: 'pi1', tenantId: 't1', outletId: 'o1' });

    expect(db.paymentIntent.findFirst).toHaveBeenCalledWith({
      where: { id: 'pi1', tenantId: 't1', outletId: 'o1' },
    });
  });

  it('setStatusById throws if no row is updated', async () => {
    const db = createDbMock();
    db.paymentIntent.updateMany.mockResolvedValue({ count: 0 });

    const repo = new PaymentIntentsRepository(db as unknown as never);

    await expect(
      repo.setStatusById({ id: 'pi1', tenantId: 't1', outletId: 'o1', status: 'AUTHORIZED' }),
    ).rejects.toThrow('PaymentIntent not found');
  });
});
