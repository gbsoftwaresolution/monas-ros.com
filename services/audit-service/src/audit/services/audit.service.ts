/* services/audit-service/src/audit/services/audit.service.ts */

import { ForbiddenException, HttpException, HttpStatus, Injectable } from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import type { AuthContext } from '../../common/request-context.js';

import { AuditRepository } from '../repositories/audit.repository.js';

@Injectable()
export class AuditService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'audit-service' });

  private readonly windowMs = 60_000;
  private readonly maxPerWindow = 120;
  private readonly buckets = new Map<string, { resetAt: number; count: number }>();

  constructor(private readonly repo: AuditRepository) {}

  private rateLimit(key: string): void {
    const now = Date.now();
    const bucket = this.buckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      this.buckets.set(key, { resetAt: now + this.windowMs, count: 1 });
      return;
    }

    bucket.count += 1;
    if (bucket.count > this.maxPerWindow)
      throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
  }

  async append(input: {
    actor: AuthContext;
    tenantId: string;
    actorUserId?: string | null;
    action: string;
    resourceType: string;
    resourceId?: string | null;
    payload: Record<string, unknown>;
  }) {
    // Enforce tenant scoping: tenant-scoped user can only write into their tenant.
    if (input.actor.tenantId && input.actor.tenantId !== input.tenantId) {
      throw new ForbiddenException('Forbidden');
    }

    const key = `${input.actor.userId}:${input.tenantId}`;
    this.rateLimit(key);

    const event = await this.repo.append({
      tenantId: input.tenantId,
      actorUserId: input.actorUserId ?? input.actor.userId,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      payload:
        input.payload as unknown as import('../../generated/prisma/index.js').Prisma.InputJsonValue,
    });

    this.logger.info('audit.event.appended', {
      eventId: event.id,
      tenantId: event.tenantId,
      action: event.action,
      resourceType: event.resourceType,
    });

    return event;
  }
}
