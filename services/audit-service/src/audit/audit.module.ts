/* services/audit-service/src/audit/audit.module.ts */

import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';

import { AuditController } from './controllers/audit.controller.js';
import { AuditQueryController } from './controllers/audit-query.controller.js';
import { InternalGuard } from './guards/internal.guard.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { AuditRepository } from './repositories/audit.repository.js';
import { AuditQueryService } from './services/audit-query.service.js';
import { AuditService } from './services/audit.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [AuditController, AuditQueryController],
  providers: [AuditRepository, AuditService, AuditQueryService, InternalGuard, PermissionGuard],
})
export class AuditModule {}
