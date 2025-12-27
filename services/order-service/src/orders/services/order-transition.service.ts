import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import type { RequestWithContext } from '../../common/request-context.js';
import { DatabaseService } from '../../database/database.service.js';
import type { Order } from '../../generated/prisma/index.js';

import { OrdersRepository } from '../repositories/orders.repository.js';

import { requireActorScope } from './auth-scope.util.js';
import { IdempotencyService } from './idempotency.service.js';
import { OrderDomainEvents } from './order-domain-events.js';
import { TotalsService } from './totals.service.js';

type OrderBundle = {
  order: unknown;
  lines: unknown[];
  discounts: unknown[];
};

function requireIdempotencyKey(req: RequestWithContext): void {
  const keyHeader = req.headers?.['idempotency-key'];
  const key = typeof keyHeader === 'string' ? keyHeader.trim() : '';
  if (!key) throw new BadRequestException('Idempotency-Key header is required');
}

@Injectable()
export class OrderTransitionService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'order-service' });

  constructor(
    private readonly db: DatabaseService,
    private readonly ordersRepo: OrdersRepository,
    private readonly totals: TotalsService,
    private readonly idempotency: IdempotencyService,
    private readonly events: OrderDomainEvents,
  ) {}

  async place(req: RequestWithContext, input: { id: string }): Promise<OrderBundle> {
    requireIdempotencyKey(req);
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

        if (order.status === 'PLACED') {
          return await this.getBundle(order.id);
        }
        this.ensureTransition(order, 'DRAFT');

        const lineCount = await this.db.orderLine.count({ where: { orderId: order.id } });
        if (lineCount < 1)
          throw new ConflictException('Cannot place an order without at least 1 line');

        await this.assertTotalsConsistent(order);

        const placedAt = new Date();

        await this.db.$transaction(async (tx) => {
          await tx.order.update({
            where: { id: order.id },
            data: { status: 'PLACED', placedAt },
          });
        });

        this.logger.info('order.place', {
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });
        this.events.emit({
          type: 'order.placed',
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
          at: placedAt.toISOString(),
        });

        return await this.getBundle(order.id);
      },
    });
  }

  async pay(
    req: RequestWithContext,
    input: { id: string; paymentIntentId: string },
  ): Promise<OrderBundle> {
    requireIdempotencyKey(req);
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

        if (order.status === 'PAID') {
          return await this.getBundle(order.id);
        }
        this.ensureTransition(order, 'PLACED');

        await this.assertTotalsConsistent(order);

        const paidAt = new Date();

        await this.db.$transaction(async (tx) => {
          await tx.orderPaymentRef.create({
            data: {
              orderId: order.id,
              paymentIntentId: input.paymentIntentId,
              status: 'CAPTURED',
            },
          });

          await tx.order.update({
            where: { id: order.id },
            data: { status: 'PAID', paidAt },
          });
        });

        this.logger.info('order.pay', {
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
          paymentIntentId: input.paymentIntentId,
        });

        this.events.emit({
          type: 'order.paid',
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
          paymentIntentId: input.paymentIntentId,
          at: paidAt.toISOString(),
        });

        return await this.getBundle(order.id);
      },
    });
  }

  async cancel(
    req: RequestWithContext,
    input: { id: string; reason?: string },
  ): Promise<OrderBundle> {
    requireIdempotencyKey(req);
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

        if (order.status === 'CANCELED') {
          return await this.getBundle(order.id);
        }

        if (order.status !== 'DRAFT' && order.status !== 'PLACED') {
          this.logger.warn('order.invalid_transition', {
            orderId: order.id,
            from: order.status,
            required: 'DRAFT|PLACED',
          });
          throw new ConflictException('Invalid order state transition');
        }

        const canceledAt = new Date();

        await this.db.order.update({
          where: { id: order.id },
          data: {
            status: 'CANCELED',
            canceledAt,
            canceledReason: input.reason ?? null,
          },
        });

        this.logger.info('order.cancel', {
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
        });

        this.events.emit({
          type: 'order.canceled',
          orderId: order.id,
          tenantId: scope.tenantId,
          outletId: scope.outletId,
          ...(input.reason ? { reason: input.reason } : {}),
          at: canceledAt.toISOString(),
        });

        return await this.getBundle(order.id);
      },
    });
  }

  private ensureTransition(order: Order, required: 'DRAFT' | 'PLACED'): void {
    if (order.status !== required) {
      this.logger.warn('order.invalid_transition', {
        orderId: order.id,
        from: order.status,
        required,
      });
      throw new ConflictException('Invalid order state transition');
    }
  }

  private async assertTotalsConsistent(order: Order): Promise<void> {
    const lines = await this.db.orderLine.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: 'asc' },
    });
    const lineIds = lines.map((l) => l.id);
    const modifiers = lineIds.length
      ? await this.db.orderLineModifier.findMany({ where: { orderLineId: { in: lineIds } } })
      : [];
    const discounts = await this.db.orderDiscount.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: 'asc' },
    });

    let totals;
    try {
      totals = this.totals.compute({
        lines: lines.map((l) => ({ qty: l.qty, unitPriceSnapshot: String(l.unitPriceSnapshot) })),
        modifiers: modifiers.map((m) => ({
          qty: m.qty,
          unitPriceSnapshot: String(m.unitPriceSnapshot),
        })),
        discounts: discounts.map((d) => ({ type: d.type, value: String(d.value) })),
      });
    } catch {
      throw new ConflictException('Totals are not consistent');
    }

    const same =
      String(order.subtotal) === totals.subtotal &&
      String(order.discountsTotal) === totals.discountsTotal &&
      String(order.taxTotal) === totals.taxTotal &&
      String(order.grandTotal) === totals.grandTotal;

    if (!same) {
      this.logger.warn('order.totals_mismatch', {
        orderId: order.id,
        stored: {
          subtotal: String(order.subtotal),
          discountsTotal: String(order.discountsTotal),
          taxTotal: String(order.taxTotal),
          grandTotal: String(order.grandTotal),
        },
        computed: {
          subtotal: totals.subtotal,
          discountsTotal: totals.discountsTotal,
          taxTotal: totals.taxTotal,
          grandTotal: totals.grandTotal,
        },
      });
      throw new ConflictException('Totals are not consistent');
    }
  }

  private async getBundle(orderId: string): Promise<OrderBundle> {
    const order = await this.db.order.findFirst({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    const lines = await this.db.orderLine.findMany({
      where: { orderId },
      orderBy: { createdAt: 'asc' },
    });
    const lineIds = lines.map((l) => l.id);
    const modifiers = lineIds.length
      ? await this.db.orderLineModifier.findMany({ where: { orderLineId: { in: lineIds } } })
      : [];

    const modifiersByLine = new Map<string, unknown[]>();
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
      where: { orderId },
      orderBy: { createdAt: 'asc' },
    });

    return { order, lines: linesWithModifiers, discounts };
  }
}
