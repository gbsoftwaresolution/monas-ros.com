/* services/audit-service/src/audit/repositories/audit.repository.ts */

import { Injectable } from '@nestjs/common';

import { createLogger, isTracingEnabled, withSpan } from '@monas-ros/observability';

import {
  Prisma,
  type AuditEvent,
  type Prisma as PrismaTypes,
} from '../../generated/prisma/index.js';
import { DatabaseService } from '../../database/database.service.js';
import { computeAuditEventHash } from '../utils/hash.util.js';

@Injectable()
export class AuditRepository {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'audit-service' });

  constructor(private readonly db: DatabaseService) {}

  async append(input: {
    tenantId: string;
    actorUserId?: string | null;
    action: string;
    resourceType: string;
    resourceId?: string | null;
    payload: PrismaTypes.InputJsonValue;
    occurredAt?: Date;
  }): Promise<AuditEvent> {
    const run = async (): Promise<AuditEvent> => {
      return await this.db.$transaction(
        async (tx) => {
          const last = await tx.auditEvent.findFirst({
            where: { tenantId: input.tenantId },
            orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
            select: { currentHash: true },
          });

          const occurredAt = input.occurredAt ?? new Date();
          const previousHash = last?.currentHash ?? null;

          const currentHash = computeAuditEventHash({
            tenantId: input.tenantId,
            actorUserId: input.actorUserId ?? null,
            action: input.action,
            resourceType: input.resourceType,
            resourceId: input.resourceId ?? null,
            payload: input.payload,
            occurredAt,
            previousHash,
          });

          const created = await tx.auditEvent.create({
            data: {
              tenantId: input.tenantId,
              actorUserId: input.actorUserId ?? null,
              action: input.action,
              resourceType: input.resourceType,
              resourceId: input.resourceId ?? null,
              payload: input.payload,
              occurredAt,
              previousHash,
              currentHash,
            },
          });

          return created;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    };

    if (isTracingEnabled()) {
      return await withSpan('audit', 'audit.append', async (span) => {
        span.setAttribute('audit.tenantId', input.tenantId);
        span.setAttribute('audit.action', input.action);
        span.setAttribute('audit.resourceType', input.resourceType);
        const event = await run();
        span.setAttribute('audit.eventId', event.id);
        return event;
      });
    }

    try {
      return await run();
    } catch (err) {
      this.logger.error('audit.append.failed', {
        err: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  async findByIdScoped(input: { tenantId: string; id: string }): Promise<AuditEvent | null> {
    return await this.db.auditEvent.findFirst({
      where: { id: input.id, tenantId: input.tenantId },
    });
  }

  async list(input: {
    tenantId: string;
    occurredFrom?: Date;
    occurredTo?: Date;
    actorUserId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
    skip: number;
    take: number;
  }): Promise<AuditEvent[]> {
    return await this.db.auditEvent.findMany({
      where: {
        tenantId: input.tenantId,
        ...(input.actorUserId ? { actorUserId: input.actorUserId } : {}),
        ...(input.action ? { action: input.action } : {}),
        ...(input.resourceType ? { resourceType: input.resourceType } : {}),
        ...(input.resourceId ? { resourceId: input.resourceId } : {}),
        ...(input.occurredFrom || input.occurredTo
          ? {
              occurredAt: {
                ...(input.occurredFrom ? { gte: input.occurredFrom } : {}),
                ...(input.occurredTo ? { lte: input.occurredTo } : {}),
              },
            }
          : {}),
      },
      orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
      skip: input.skip,
      take: input.take,
    });
  }

  async count(input: {
    tenantId: string;
    occurredFrom?: Date;
    occurredTo?: Date;
    actorUserId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
  }): Promise<number> {
    return await this.db.auditEvent.count({
      where: {
        tenantId: input.tenantId,
        ...(input.actorUserId ? { actorUserId: input.actorUserId } : {}),
        ...(input.action ? { action: input.action } : {}),
        ...(input.resourceType ? { resourceType: input.resourceType } : {}),
        ...(input.resourceId ? { resourceId: input.resourceId } : {}),
        ...(input.occurredFrom || input.occurredTo
          ? {
              occurredAt: {
                ...(input.occurredFrom ? { gte: input.occurredFrom } : {}),
                ...(input.occurredTo ? { lte: input.occurredTo } : {}),
              },
            }
          : {}),
      },
    });
  }
}
