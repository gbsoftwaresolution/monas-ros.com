/* services/tenant-service/src/tenancy/services/tenants.service.ts */

import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { TenantStatus, type Tenant } from '../../generated/prisma/index.js';

import { createLogger } from '@monas-ros/observability';

import type { AuthContext } from '../../common/request-context.js';

import { TenantRepository } from '../repositories/tenant.repository.js';

@Injectable()
export class TenantsService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'tenant-service' });

  constructor(private readonly tenants: TenantRepository) {}

  async create(input: {
    actor: AuthContext;
    name: string;
    country: string;
    currency: string;
    timezone: string;
    status?: TenantStatus;
  }): Promise<Tenant> {
    if (input.actor.tenantId) throw new ForbiddenException('Already scoped to a tenant');

    const tenant = await this.tenants.create({
      name: input.name,
      country: input.country,
      currency: input.currency,
      timezone: input.timezone,
      ...(input.status ? { status: input.status } : {}),
    });

    this.logger.info('tenancy.tenant.created', { tenantId: tenant.id });
    return tenant;
  }

  async getById(input: { actor: AuthContext; id: string }): Promise<Tenant> {
    if (input.actor.tenantId && input.actor.tenantId !== input.id) throw new ForbiddenException('Forbidden');

    const tenant = await this.tenants.findById(input.id);
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async list(input: { actor: AuthContext; page: number; pageSize: number }) {
    const skip = (input.page - 1) * input.pageSize;

    const tenantId = input.actor.tenantId;

    const [items, total] = await Promise.all([
      this.tenants.list({ skip, take: input.pageSize, ...(tenantId ? { tenantId } : {}) }),
      this.tenants.count({ ...(tenantId ? { tenantId } : {}) }),
    ]);

    return { items, page: input.page, pageSize: input.pageSize, total };
  }
}
