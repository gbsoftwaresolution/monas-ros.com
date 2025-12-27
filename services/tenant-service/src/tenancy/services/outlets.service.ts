/* services/tenant-service/src/tenancy/services/outlets.service.ts */

import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OutletStatus, TaxRegime } from '../../generated/prisma/index.js';

import { createLogger } from '@monas-ros/observability';

import type { AuthContext } from '../../common/request-context.js';

import { BrandRepository } from '../repositories/brand.repository.js';
import { OutletRepository } from '../repositories/outlet.repository.js';

@Injectable()
export class OutletsService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'tenant-service' });

  constructor(
    private readonly outlets: OutletRepository,
    private readonly brands: BrandRepository,
  ) {}

  async create(input: {
    actor: AuthContext;
    brandId: string;
    name: string;
    country: string;
    timezone: string;
    currency: string;
    taxRegime: TaxRegime;
    status?: OutletStatus;
  }) {
    const tenantId = input.actor.tenantId;
    if (!tenantId) throw new ForbiddenException('Missing tenant scope');

    const brand = await this.brands.findById(input.brandId);
    if (!brand || brand.tenantId !== tenantId) throw new ForbiddenException('Invalid brandId');

    const outlet = await this.outlets.create({
      name: input.name,
      country: input.country,
      timezone: input.timezone,
      currency: input.currency,
      taxRegime: input.taxRegime,
      ...(input.status ? { status: input.status } : {}),
      tenant: { connect: { id: tenantId } },
      brand: { connect: { id: input.brandId } },
    });

    this.logger.info('tenancy.outlet.created', { outletId: outlet.id, tenantId });
    return outlet;
  }

  async getById(input: { actor: AuthContext; id: string }) {
    const outlet = await this.outlets.findById(input.id);
    if (!outlet) throw new NotFoundException('Outlet not found');

    const tenantOk = input.actor.tenantId && outlet.tenantId === input.actor.tenantId;
    const outletOk = input.actor.outletIds?.includes(outlet.id) ?? false;
    if (!tenantOk && !outletOk) throw new ForbiddenException('Forbidden');

    return outlet;
  }

  async list(input: { actor: AuthContext; page: number; pageSize: number }) {
    const tenantId = input.actor.tenantId;
    if (!tenantId) throw new ForbiddenException('Missing tenant scope');

    const skip = (input.page - 1) * input.pageSize;

    const [items, total] = await Promise.all([
      this.outlets.listByTenant({ tenantId, skip, take: input.pageSize }),
      this.outlets.countByTenant(tenantId),
    ]);

    return { items, page: input.page, pageSize: input.pageSize, total };
  }

  async updateSettings(input: {
    actor: AuthContext;
    id: string;
    country?: string;
    timezone?: string;
    currency?: string;
    taxRegime?: TaxRegime;
  }) {
    const outlet = await this.outlets.findById(input.id);
    if (!outlet) throw new NotFoundException('Outlet not found');

    const tenantOk = input.actor.tenantId && outlet.tenantId === input.actor.tenantId;
    const outletOk = input.actor.outletIds?.includes(outlet.id) ?? false;
    if (!tenantOk && !outletOk) throw new ForbiddenException('Forbidden');

    const updated = await this.outlets.updateSettings(outlet.id, {
      ...(input.country ? { country: input.country } : {}),
      ...(input.timezone ? { timezone: input.timezone } : {}),
      ...(input.currency ? { currency: input.currency } : {}),
      ...(input.taxRegime ? { taxRegime: input.taxRegime } : {}),
    });

    this.logger.info('tenancy.outlet.settings_updated', { outletId: updated.id, tenantId: updated.tenantId });
    return updated;
  }
}
