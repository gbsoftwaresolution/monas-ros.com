/* services/iam-service/src/iam/controllers/roles.controller.ts */

import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CreateRoleDto, AssignRolePermissionsDto } from '../dto/roles.dto.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { RolesService } from '../services/roles.service.js';

@ApiTags('roles')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@RequirePermissions('role:manage')
@Controller('roles')
export class RolesController {
  constructor(private readonly roles: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'List roles' })
  async list() {
    return await this.roles.listRoles();
  }

  @Post()
  @ApiOperation({ summary: 'Create role' })
  async create(@Body() dto: CreateRoleDto) {
    return await this.roles.createRole(dto);
  }

  @Post(':id/permissions')
  @ApiOperation({ summary: 'Assign permissions to role' })
  async assignPermissions(@Param('id') roleId: string, @Body() dto: AssignRolePermissionsDto) {
    return await this.roles.assignPermissionsToRole(roleId, dto.permissionKeys);
  }
}
