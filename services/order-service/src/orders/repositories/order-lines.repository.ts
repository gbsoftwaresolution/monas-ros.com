/* services/order-service/src/orders/repositories/order-lines.repository.ts */

import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type OrderLine, type OrderLineModifier } from '../../generated/prisma/index.js';

@Injectable()
export class OrderLinesRepository {
  constructor(private readonly db: DatabaseService) {}

  async createLine(input: {
    orderId: string;
    tenantId: string;
    outletId: string;
    itemId: string;
    itemNameSnapshot: string;
    qty: number;
    unitPriceSnapshot: string;
    lineTotal: string;
  }): Promise<OrderLine> {
    return this.db.orderLine.create({
      data: {
        orderId: input.orderId,
        tenantId: input.tenantId,
        outletId: input.outletId,
        itemId: input.itemId,
        itemNameSnapshot: input.itemNameSnapshot,
        qty: input.qty,
        unitPriceSnapshot: input.unitPriceSnapshot,
        lineTotal: input.lineTotal,
      },
    });
  }

  async addModifier(input: {
    orderLineId: string;
    modifierId: string;
    modifierNameSnapshot: string;
    qty: number;
    unitPriceSnapshot: string;
    lineTotal: string;
  }): Promise<OrderLineModifier> {
    return this.db.orderLineModifier.create({
      data: {
        orderLineId: input.orderLineId,
        modifierId: input.modifierId,
        modifierNameSnapshot: input.modifierNameSnapshot,
        qty: input.qty,
        unitPriceSnapshot: input.unitPriceSnapshot,
        lineTotal: input.lineTotal,
      },
    });
  }

  async listLines(input: { orderId: string }): Promise<OrderLine[]> {
    return this.db.orderLine.findMany({
      where: { orderId: input.orderId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async listModifiers(input: { orderLineId: string }): Promise<OrderLineModifier[]> {
    return this.db.orderLineModifier.findMany({ where: { orderLineId: input.orderLineId } });
  }
}
