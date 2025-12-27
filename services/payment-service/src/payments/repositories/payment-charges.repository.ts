import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type PaymentCharge, type PaymentChargeStatus } from '../../generated/prisma/index.js';

@Injectable()
export class PaymentChargesRepository {
  constructor(private readonly db: DatabaseService) {}

  async createForIntent(input: {
    tenantId: string;
    outletId: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    providerChargeId?: string;
    status?: PaymentChargeStatus;
  }): Promise<PaymentCharge> {
    return this.db.$transaction(async (tx) => {
      const intent = await tx.paymentIntent.findFirst({
        where: { id: input.paymentIntentId, tenantId: input.tenantId, outletId: input.outletId },
      });
      if (!intent) throw new Error('PaymentIntent not found');

      return tx.paymentCharge.create({
        data: {
          paymentIntentId: intent.id,
          amount: input.amount,
          currency: input.currency,
          providerChargeId: input.providerChargeId ?? null,
          status: input.status ?? 'AUTHORIZED',
        },
      });
    });
  }

  async findById(input: {
    id: string;
    tenantId: string;
    outletId: string;
  }): Promise<PaymentCharge | null> {
    return this.db.paymentCharge.findFirst({
      where: { id: input.id, intent: { tenantId: input.tenantId, outletId: input.outletId } },
    });
  }

  async listByIntentId(input: {
    paymentIntentId: string;
    tenantId: string;
    outletId: string;
    take: number;
    skip: number;
  }): Promise<PaymentCharge[]> {
    return this.db.paymentCharge.findMany({
      where: {
        paymentIntentId: input.paymentIntentId,
        intent: { tenantId: input.tenantId, outletId: input.outletId },
      },
      orderBy: { createdAt: 'desc' },
      take: input.take,
      skip: input.skip,
    });
  }
}
