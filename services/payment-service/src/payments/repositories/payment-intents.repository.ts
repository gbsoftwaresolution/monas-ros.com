import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type PaymentIntent, type PaymentIntentStatus } from '../../generated/prisma/index.js';

@Injectable()
export class PaymentIntentsRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: {
    tenantId: string;
    outletId: string;
    orderId: string;
    amount: number;
    currency: string;
    provider: string;
    providerIntentId?: string;
    status?: PaymentIntentStatus;
  }): Promise<PaymentIntent> {
    return this.db.paymentIntent.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        orderId: input.orderId,
        amount: input.amount,
        currency: input.currency,
        status: input.status ?? 'CREATED',
        provider: input.provider,
        providerIntentId: input.providerIntentId ?? null,
      },
    });
  }

  async findById(input: {
    id: string;
    tenantId: string;
    outletId: string;
  }): Promise<PaymentIntent | null> {
    return this.db.paymentIntent.findFirst({
      where: {
        id: input.id,
        tenantId: input.tenantId,
        outletId: input.outletId,
      },
    });
  }

  async findByOrderId(input: {
    orderId: string;
    tenantId: string;
    outletId: string;
  }): Promise<PaymentIntent | null> {
    return this.db.paymentIntent.findFirst({
      where: {
        orderId: input.orderId,
        tenantId: input.tenantId,
        outletId: input.outletId,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async setStatusById(input: {
    id: string;
    tenantId: string;
    outletId: string;
    status: PaymentIntentStatus;
  }): Promise<PaymentIntent> {
    const updated = await this.db.paymentIntent.updateMany({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
      data: { status: input.status },
    });

    if (updated.count !== 1) {
      throw new Error('PaymentIntent not found');
    }

    const found = await this.findById({
      id: input.id,
      tenantId: input.tenantId,
      outletId: input.outletId,
    });
    if (!found) throw new Error('PaymentIntent not found');
    return found;
  }
}
