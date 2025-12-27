/* services/order-service/src/orders/repositories/orders.repository.ts */

import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type Order, type OrderChannel, type OrderStatus } from '../../generated/prisma/index.js';

@Injectable()
export class OrdersRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: {
    tenantId: string;
    outletId: string;
    channel: OrderChannel;
    currency: string;
    customerName?: string | null;
    notes?: string | null;
  }): Promise<Order> {
    return this.db.order.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        channel: input.channel,
        status: 'DRAFT',
        currency: input.currency,
        customerName: input.customerName ?? null,
        notes: input.notes ?? null,
        subtotal: 0,
        discountsTotal: 0,
        taxTotal: 0,
        grandTotal: 0,
      },
    });
  }

  async findById(input: { id: string; tenantId: string; outletId: string }): Promise<Order | null> {
    return this.db.order.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  async listByOutletAndStatus(input: {
    tenantId: string;
    outletId: string;
    status?: OrderStatus;
    take: number;
    skip: number;
  }): Promise<Order[]> {
    return this.db.order.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        ...(input.status ? { status: input.status } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: input.take,
      skip: input.skip,
    });
  }
}
