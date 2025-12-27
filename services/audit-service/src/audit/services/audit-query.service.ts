/* services/audit-service/src/audit/services/audit-query.service.ts */

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import type { AuthContext } from '../../common/request-context.js';

import { AuditRepository } from '../repositories/audit.repository.js';

@Injectable()
export class AuditQueryService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'audit-service' });

  constructor(private readonly repo: AuditRepository) {}

  private resolveTenantId(actor: AuthContext, requested?: string): string {
    if (actor.tenantId) {
      if (requested && requested !== actor.tenantId) throw new ForbiddenException('Forbidden');
      return actor.tenantId;
    }

    if (!requested) throw new BadRequestException('tenantId is required');
    return requested;
  }

  async list(input: {
    actor: AuthContext;
    tenantId?: string;
    occurredFrom?: Date;
    occurredTo?: Date;
    actorUserId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
    page: number;
    pageSize: number;
  }) {
    const tenantId = this.resolveTenantId(input.actor, input.tenantId);
    const skip = (input.page - 1) * input.pageSize;

    const [items, total] = await Promise.all([
      this.repo.list({
        tenantId,
        skip,
        take: input.pageSize,
        ...(input.occurredFrom ? { occurredFrom: input.occurredFrom } : {}),
        ...(input.occurredTo ? { occurredTo: input.occurredTo } : {}),
        ...(input.actorUserId ? { actorUserId: input.actorUserId } : {}),
        ...(input.action ? { action: input.action } : {}),
        ...(input.resourceType ? { resourceType: input.resourceType } : {}),
        ...(input.resourceId ? { resourceId: input.resourceId } : {}),
      }),
      this.repo.count({
        tenantId,
        ...(input.occurredFrom ? { occurredFrom: input.occurredFrom } : {}),
        ...(input.occurredTo ? { occurredTo: input.occurredTo } : {}),
        ...(input.actorUserId ? { actorUserId: input.actorUserId } : {}),
        ...(input.action ? { action: input.action } : {}),
        ...(input.resourceType ? { resourceType: input.resourceType } : {}),
        ...(input.resourceId ? { resourceId: input.resourceId } : {}),
      }),
    ]);

    this.logger.info('audit.events.queried', {
      tenantId,
      userId: input.actor.userId,
      page: input.page,
      pageSize: input.pageSize,
      total,
      filters: {
        ...(input.occurredFrom ? { occurredFrom: input.occurredFrom.toISOString() } : {}),
        ...(input.occurredTo ? { occurredTo: input.occurredTo.toISOString() } : {}),
        ...(input.actorUserId ? { actorUserId: input.actorUserId } : {}),
        ...(input.action ? { action: input.action } : {}),
        ...(input.resourceType ? { resourceType: input.resourceType } : {}),
        ...(input.resourceId ? { resourceId: input.resourceId } : {}),
      },
    });

    return { items, page: input.page, pageSize: input.pageSize, total };
  }

  async getById(input: { actor: AuthContext; tenantId?: string; id: string }) {
    const tenantId = this.resolveTenantId(input.actor, input.tenantId);

    const event = await this.repo.findByIdScoped({ tenantId, id: input.id });
    if (!event) throw new NotFoundException('Audit event not found');

    this.logger.info('audit.event.read', {
      tenantId,
      userId: input.actor.userId,
      eventId: input.id,
    });
    return event;
  }
}
