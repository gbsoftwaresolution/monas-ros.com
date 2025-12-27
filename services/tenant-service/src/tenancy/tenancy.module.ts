/* services/tenant-service/src/tenancy/tenancy.module.ts */

import { Module } from '@nestjs/common';

import { BrandsController } from './controllers/brands.controller.js';
import { OutletsController } from './controllers/outlets.controller.js';
import { TenantsController } from './controllers/tenants.controller.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { BrandRepository } from './repositories/brand.repository.js';
import { OutletRepository } from './repositories/outlet.repository.js';
import { TenantRepository } from './repositories/tenant.repository.js';
import { BrandsService } from './services/brands.service.js';
import { OutletsService } from './services/outlets.service.js';
import { TenantsService } from './services/tenants.service.js';

@Module({
  controllers: [TenantsController, BrandsController, OutletsController],
  providers: [
    PermissionGuard,
    TenantRepository,
    BrandRepository,
    OutletRepository,
    TenantsService,
    BrandsService,
    OutletsService,
  ],
})
export class TenancyModule {}
