import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type PaymentRefund, type PaymentRefundStatus } from '../../generated/prisma/index.js';

@Injectable()
export class PaymentRefundsRepository {
  constructor(private readonly db: DatabaseService) {}

  async createForCharge(input: {
    tenantId: string;
    outletId: string;
    paymentChargeId: string;
    amount: number;
    currency: string;
    providerRefundId?: string;
    status?: PaymentRefundStatus;
  }): Promise<PaymentRefund> {
    return this.db.$transaction(async (tx) => {
      const charge = await tx.paymentCharge.findFirst({
        where: {
          id: input.paymentChargeId,
          intent: { tenantId: input.tenantId, outletId: input.outletId },
        },
      });
      if (!charge) throw new Error('PaymentCharge not found');

      return tx.paymentRefund.create({
        data: {
          paymentChargeId: charge.id,
          amount: input.amount,
          currency: input.currency,
          providerRefundId: input.providerRefundId ?? null,
          status: input.status ?? 'PENDING',
        },
      });
    });
  }

  async findById(input: {
    id: string;
    tenantId: string;
    outletId: string;
  }): Promise<PaymentRefund | null> {
    return this.db.paymentRefund.findFirst({
      where: {
        id: input.id,
        charge: { intent: { tenantId: input.tenantId, outletId: input.outletId } },
      },
    });
  }

  async listByChargeId(input: {
    paymentChargeId: string;
    tenantId: string;
    outletId: string;
    take: number;
    skip: number;
  }): Promise<PaymentRefund[]> {
    return this.db.paymentRefund.findMany({
      where: {
        paymentChargeId: input.paymentChargeId,
        charge: { intent: { tenantId: input.tenantId, outletId: input.outletId } },
      },
      orderBy: { createdAt: 'desc' },
      take: input.take,
      skip: input.skip,
    });
  }
}
