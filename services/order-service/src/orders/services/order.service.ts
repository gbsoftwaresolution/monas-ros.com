import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import type { RequestWithContext } from '../../common/request-context.js';
import { DatabaseService } from '../../database/database.service.js';
import type {
  Order,
  OrderDiscount,
  OrderLine,
  OrderLineModifier,
} from '../../generated/prisma/index.js';

import { OrdersRepository } from '../repositories/orders.repository.js';
import { OrderLinesRepository } from '../repositories/order-lines.repository.js';

import { requireActorScope } from './auth-scope.util.js';
import { IdempotencyService } from './idempotency.service.js';
import { TotalsService } from './totals.service.js';

type OrderBundle = {
  order: Order;
  lines: (OrderLine & { modifiers: OrderLineModifier[] })[];
  discounts: OrderDiscount[];
};

@Injectable()
export class OrderService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'order-service' });

  constructor(
    private readonly db: DatabaseService,
    private readonly ordersRepo: OrdersRepository,
    private readonly linesRepo: OrderLinesRepository,
    private readonly totals: TotalsService,
    private readonly idempotency: IdempotencyService,
  ) {}

  async createOrder(
    req: RequestWithContext,
    body: {
      channel: 'POS' | 'ONLINE' | 'KIOSK';
      currency: string;
      customerName?: string;
      notes?: string;
    },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body,
      handler: async () => {
        this.logger.info('order.create', { tenantId: scope.tenantId, outletId: scope.outletId });

        const order = await this.ordersRepo.create({
          tenantId: scope.tenantId,
          outletId: scope.outletId,
          channel: body.channel,
          currency: body.currency,
          customerName: body.customerName ?? null,
          notes: body.notes ?? null,
        });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });

        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async getOrder(req: RequestWithContext, input: { id: string }): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    const order = await this.ordersRepo.findById({
      id: input.id,
      tenantId: scope.tenantId,
      outletId: scope.outletId,
    });
    if (!order) throw new NotFoundException('Order not found');

    const lines = await this.db.orderLine.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: 'asc' },
    });
    const lineIds = lines.map((l) => l.id);
    const modifiers = lineIds.length
      ? await this.db.orderLineModifier.findMany({ where: { orderLineId: { in: lineIds } } })
      : [];

    const modifiersByLine = new Map<string, OrderLineModifier[]>();
    for (const m of modifiers) {
      const arr = modifiersByLine.get(m.orderLineId) ?? [];
      arr.push(m);
      modifiersByLine.set(m.orderLineId, arr);
    }

    const linesWithModifiers = lines.map((l) => ({
      ...l,
      modifiers: modifiersByLine.get(l.id) ?? [],
    }));

    const discounts = await this.db.orderDiscount.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: 'asc' },
    });

    return { order, lines: linesWithModifiers, discounts };
  }

  async patchOrder(
    req: RequestWithContext,
    input: { id: string; customerName?: string; notes?: string },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        await this.db.order.update({
          where: { id: order.id },
          data: {
            customerName: input.customerName ?? order.customerName,
            notes: input.notes ?? order.notes,
          },
        });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async addLine(
    req: RequestWithContext,
    input: { orderId: string; itemId: string; itemName: string; qty: number },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        await this.linesRepo.createLine({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
          itemId: input.itemId,
          itemNameSnapshot: input.itemName,
          qty: input.qty,
          unitPriceSnapshot: '0.00',
          lineTotal: '0.00',
        });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async patchLine(
    req: RequestWithContext,
    input: { orderId: string; lineId: string; qty?: number },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        const line = await this.db.orderLine.findFirst({
          where: { id: input.lineId, orderId: order.id },
        });
        if (!line) throw new NotFoundException('Order line not found');

        await this.db.orderLine.update({
          where: { id: line.id },
          data: {
            qty: input.qty ?? line.qty,
          },
        });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async deleteLine(
    req: RequestWithContext,
    input: { orderId: string; lineId: string },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        const line = await this.db.orderLine.findFirst({
          where: { id: input.lineId, orderId: order.id },
        });
        if (!line) throw new NotFoundException('Order line not found');

        await this.db.orderLine.delete({ where: { id: line.id } });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async addModifier(
    req: RequestWithContext,
    input: {
      orderId: string;
      lineId: string;
      modifierId: string;
      modifierName: string;
      qty: number;
    },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        const line = await this.db.orderLine.findFirst({
          where: { id: input.lineId, orderId: order.id },
        });
        if (!line) throw new NotFoundException('Order line not found');

        const existing = await this.db.orderLineModifier.findFirst({
          where: { orderLineId: line.id, modifierId: input.modifierId },
        });
        if (existing) throw new ConflictException('Modifier already exists on line');

        await this.linesRepo.addModifier({
          orderLineId: line.id,
          modifierId: input.modifierId,
          modifierNameSnapshot: input.modifierName,
          qty: input.qty,
          unitPriceSnapshot: '0.00',
          lineTotal: '0.00',
        });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async patchModifier(
    req: RequestWithContext,
    input: { orderId: string; lineId: string; modifierId: string; qty?: number },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        const line = await this.db.orderLine.findFirst({
          where: { id: input.lineId, orderId: order.id },
        });
        if (!line) throw new NotFoundException('Order line not found');

        const modifier = await this.db.orderLineModifier.findFirst({
          where: { orderLineId: line.id, modifierId: input.modifierId },
        });
        if (!modifier) throw new NotFoundException('Modifier not found');

        await this.db.orderLineModifier.update({
          where: { id: modifier.id },
          data: { qty: input.qty ?? modifier.qty },
        });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async deleteModifier(
    req: RequestWithContext,
    input: { orderId: string; lineId: string; modifierId: string },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        const line = await this.db.orderLine.findFirst({
          where: { id: input.lineId, orderId: order.id },
        });
        if (!line) throw new NotFoundException('Order line not found');

        const modifier = await this.db.orderLineModifier.findFirst({
          where: { orderLineId: line.id, modifierId: input.modifierId },
        });
        if (!modifier) throw new NotFoundException('Modifier not found');

        await this.db.orderLineModifier.delete({ where: { id: modifier.id } });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async addDiscount(
    req: RequestWithContext,
    input: { orderId: string; type: 'PERCENT' | 'AMOUNT'; value: string; reason?: string },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        await this.db.orderDiscount.create({
          data: {
            orderId: order.id,
            type: input.type,
            value: input.value,
            reason: input.reason ?? null,
            approvedByUserId: scope.userId,
            amountApplied: '0.00',
          },
        });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  async deleteDiscount(
    req: RequestWithContext,
    input: { orderId: string; discountId: string },
  ): Promise<OrderBundle> {
    const scope = requireActorScope(req);

    return await this.idempotency.run({
      req,
      scope,
      body: input,
      handler: async () => {
        const order = await this.ordersRepo.findById({
          id: input.orderId,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        if (!order) throw new NotFoundException('Order not found');
        this.ensureDraft(order);

        const discount = await this.db.orderDiscount.findFirst({
          where: { id: input.discountId, orderId: order.id },
        });
        if (!discount) throw new NotFoundException('Discount not found');

        await this.db.orderDiscount.delete({ where: { id: discount.id } });

        await this.recalculateAndPersistTotals({
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        return await this.getOrder(req, { id: order.id });
      },
    });
  }

  private ensureDraft(order: Order): void {
    if (order.status !== 'DRAFT') {
      throw new ConflictException('Only DRAFT orders are mutable');
    }
  }

  private async recalculateAndPersistTotals(input: {
    orderId: string;
    tenantId: string;
    outletId: string;
  }): Promise<void> {
    const order = await this.ordersRepo.findById({
      id: input.orderId,
      tenantId: input.tenantId,
      outletId: input.outletId,
    });
    if (!order) throw new NotFoundException('Order not found');

    const lines = await this.db.orderLine.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: 'asc' },
    });
    const lineIds = lines.map((l) => l.id);
    const modifiers = lineIds.length
      ? await this.db.orderLineModifier.findMany({ where: { orderLineId: { in: lineIds } } })
      : [];

    // Keep line totals deterministic (server-side only)
    for (const l of lines) {
      // unitPriceSnapshot is controlled by server; currently 0.00 until pricing integration is added.
      await this.db.orderLine.update({ where: { id: l.id }, data: { lineTotal: '0.00' } });
    }
    for (const m of modifiers) {
      await this.db.orderLineModifier.update({ where: { id: m.id }, data: { lineTotal: '0.00' } });
    }

    const discounts = await this.db.orderDiscount.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: 'asc' },
    });

    const totals = this.totals.compute({
      lines: lines.map((l) => ({ qty: l.qty, unitPriceSnapshot: String(l.unitPriceSnapshot) })),
      modifiers: modifiers.map((m) => ({
        qty: m.qty,
        unitPriceSnapshot: String(m.unitPriceSnapshot),
      })),
      discounts: discounts.map((d) => ({ type: d.type, value: String(d.value) })),
    });

    for (let i = 0; i < discounts.length; i += 1) {
      const d = discounts[i]!;
      const amountApplied = totals.discountAmountsApplied[i] ?? '0.00';
      await this.db.orderDiscount.update({ where: { id: d.id }, data: { amountApplied } });
    }

    await this.db.order.update({
      where: { id: order.id },
      data: {
        subtotal: totals.subtotal,
        discountsTotal: totals.discountsTotal,
        taxTotal: totals.taxTotal,
        grandTotal: totals.grandTotal,
      },
    });
  }
}
