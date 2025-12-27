/* services/iam-service/src/iam/controllers/permissions.controller.ts */

import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { RolesService } from '../services/roles.service.js';

@ApiTags('permissions')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@RequirePermissions('role:manage')
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly roles: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'List permissions (read-only)' })
  async list() {
    return await this.roles.listPermissions();
  }
}
