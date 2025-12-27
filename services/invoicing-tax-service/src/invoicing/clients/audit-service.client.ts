import { Injectable } from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import { getEnvConfig } from '../../config/env.js';

@Injectable()
export class AuditServiceClient {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'invoicing-tax-service',
  });

  async emit(input: {
    tenantId: string;
    actorUserId: string;
    action: 'invoice.issued' | 'invoice.voided';
    resourceId: string;
    payload: unknown;
  }): Promise<void> {
    const env = getEnvConfig();

    // Best-effort: if audit service is not configured, log and return.
    if (!env.auditServiceUrl || !env.auditInternalToken) {
      this.logger.info('audit.emit.skipped', {
        action: input.action,
        resourceId: input.resourceId,
      });
      return;
    }

    const url = `${env.auditServiceUrl.replace(/\/$/, '')}/audit-events`;

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'x-internal-token': env.auditInternalToken,
      },
      body: JSON.stringify({
        tenantId: input.tenantId,
        actorUserId: input.actorUserId,
        action: input.action,
        resourceType: 'invoice',
        resourceId: input.resourceId,
        payload: input.payload,
      }),
    });

    if (!res.ok) {
      this.logger.warn('audit.emit.failed', {
        action: input.action,
        status: res.status,
        resourceId: input.resourceId,
      });
    }
  }
}
