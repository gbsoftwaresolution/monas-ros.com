import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash } from 'crypto';

import { createLogger, getCorrelationId } from '@monas-ros/observability';

import { DatabaseService } from '../../database/database.service.js';
import type { RequestWithContext } from '../../common/request-context.js';

import { requireActorScope } from './auth-scope.util.js';
import { type CreateRefundDto, type RefundDto } from '../dto/refund.dto.js';

function requireIdempotencyKey(req: RequestWithContext): string {
  const keyHeader = req.headers?.['idempotency-key'];
  const key = typeof keyHeader === 'string' ? keyHeader.trim() : undefined;
  if (!key) throw new BadRequestException('Idempotency-Key header is required');
  return key;
}

function refundId(input: {
  tenantId: string;
  outletId: string;
  route: string;
  key: string;
}): string {
  const hash = createHash('sha256')
    .update(`${input.tenantId}|${input.outletId}|${input.route}|${input.key}`)
    .digest('hex');
  return `refund_${hash}`;
}

function toRefundDto(row: {
  id: string;
  paymentChargeId: string;
  amount: unknown;
  currency: string;
  status: string;
  createdAt: Date;
}): RefundDto {
  return {
    id: row.id,
    paymentChargeId: row.paymentChargeId,
    amount: String(row.amount),
    currency: row.currency,
    status: row.status,
    createdAt: row.createdAt,
  };
}

@Injectable()
export class RefundService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'payment-service',
  });

  constructor(private readonly db: DatabaseService) {}

  async create(req: RequestWithContext, input: CreateRefundDto): Promise<RefundDto> {
    const actor = requireActorScope(req);
    const key = requireIdempotencyKey(req);
    const route = 'POST /refunds';
    const id = refundId({ tenantId: actor.tenantId, outletId: actor.outletId, route, key });

    const correlationId = getCorrelationId();

    return await this.db.$transaction(async (tx) => {
      // Idempotency replay: return existing refund if same key was used already.
      const existing = await tx.paymentRefund.findFirst({
        where: {
          id,
          charge: { intent: { tenantId: actor.tenantId, outletId: actor.outletId } },
        },
      });

      if (existing) {
        if (existing.paymentChargeId !== input.paymentChargeId) {
          throw new ConflictException('Idempotency-Key reuse with different paymentChargeId');
        }
        if (typeof input.amount === 'number' && Number(existing.amount) !== input.amount) {
          throw new ConflictException('Idempotency-Key reuse with different amount');
        }
        return toRefundDto(existing);
      }

      const charge = await tx.paymentCharge.findFirst({
        where: {
          id: input.paymentChargeId,
          intent: { tenantId: actor.tenantId, outletId: actor.outletId },
        },
      });

      if (!charge) {
        this.logger.warn('refund.invalid_charge', {
          correlationId,
          tenantId: actor.tenantId,
          outletId: actor.outletId,
        });
        throw new NotFoundException('PaymentCharge not found');
      }

      if (charge.status !== 'CAPTURED') {
        this.logger.warn('refund.invalid_state', {
          correlationId,
          tenantId: actor.tenantId,
          outletId: actor.outletId,
          chargeId: charge.id,
          status: charge.status,
        });
        throw new ConflictException('Only CAPTURED charges are refundable');
      }

      const priorRefunds = await tx.paymentRefund.findMany({
        where: { paymentChargeId: charge.id },
      });

      const refunded = priorRefunds
        .filter((r) => r.status === 'PENDING' || r.status === 'SUCCEEDED')
        .reduce((sum, r) => sum + Number(r.amount), 0);

      const capturedAmount = Number(charge.amount);
      const remaining = capturedAmount - refunded;

      if (remaining <= 0) {
        this.logger.warn('refund.no_balance', {
          correlationId,
          tenantId: actor.tenantId,
          outletId: actor.outletId,
          chargeId: charge.id,
        });
        throw new ConflictException('No refundable balance remaining');
      }

      const amount = typeof input.amount === 'number' ? input.amount : remaining;
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new BadRequestException('Refund amount must be > 0');
      }

      if (amount > remaining) {
        this.logger.warn('refund.over_refund', {
          correlationId,
          tenantId: actor.tenantId,
          outletId: actor.outletId,
          chargeId: charge.id,
          requested: amount,
          remaining,
        });
        throw new ConflictException('Refund amount exceeds refundable balance');
      }

      const created = await tx.paymentRefund.create({
        data: {
          id,
          paymentChargeId: charge.id,
          amount,
          currency: charge.currency,
          status: 'PENDING',
          providerRefundId: null,
        },
      });

      this.logger.info('refund.created', {
        correlationId,
        tenantId: actor.tenantId,
        outletId: actor.outletId,
        refundId: created.id,
        chargeId: charge.id,
        amount,
        currency: created.currency,
      });

      return toRefundDto(created);
    });
  }

  async getById(req: RequestWithContext, input: { id: string }): Promise<RefundDto> {
    const actor = requireActorScope(req);

    const row = await this.db.paymentRefund.findFirst({
      where: {
        id: input.id,
        charge: { intent: { tenantId: actor.tenantId, outletId: actor.outletId } },
      },
    });

    if (!row) throw new NotFoundException('Refund not found');
    return toRefundDto(row);
  }

  async list(
    req: RequestWithContext,
    input: {
      paymentChargeId?: string;
      paymentIntentId?: string;
      orderId?: string;
      take: number;
      skip: number;
    },
  ): Promise<RefundDto[]> {
    const actor = requireActorScope(req);

    if (input.take <= 0 || input.take > 100)
      throw new BadRequestException('take must be between 1 and 100');
    if (input.skip < 0) throw new BadRequestException('skip must be >= 0');

    const where: Record<string, unknown> = {
      charge: {
        intent: {
          tenantId: actor.tenantId,
          outletId: actor.outletId,
          ...(input.paymentIntentId ? { id: input.paymentIntentId } : {}),
          ...(input.orderId ? { orderId: input.orderId } : {}),
        },
        ...(input.paymentChargeId ? { id: input.paymentChargeId } : {}),
      },
    };

    const rows = await this.db.paymentRefund.findMany({
      where: where as never,
      orderBy: { createdAt: 'desc' },
      take: input.take,
      skip: input.skip,
    });

    return rows.map(toRefundDto);
  }
}
