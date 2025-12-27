/* services/tenant-service/src/tenancy/services/brands.service.ts */

import { ForbiddenException, Injectable } from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import type { AuthContext } from '../../common/request-context.js';

import { BrandRepository } from '../repositories/brand.repository.js';

@Injectable()
export class BrandsService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'tenant-service' });

  constructor(private readonly brands: BrandRepository) {}

  async create(input: { actor: AuthContext; name: string }) {
    const tenantId = input.actor.tenantId;
    if (!tenantId) throw new ForbiddenException('Missing tenant scope');

    const brand = await this.brands.create({
      name: input.name,
      tenant: { connect: { id: tenantId } },
    });

    this.logger.info('tenancy.brand.created', { brandId: brand.id, tenantId });
    return brand;
  }

  async list(input: { actor: AuthContext; page: number; pageSize: number }) {
    const tenantId = input.actor.tenantId;
    if (!tenantId) throw new ForbiddenException('Missing tenant scope');

    const skip = (input.page - 1) * input.pageSize;

    const [items, total] = await Promise.all([
      this.brands.listByTenant({ tenantId, skip, take: input.pageSize }),
      this.brands.countByTenant(tenantId),
    ]);

    return { items, page: input.page, pageSize: input.pageSize, total };
  }
}
