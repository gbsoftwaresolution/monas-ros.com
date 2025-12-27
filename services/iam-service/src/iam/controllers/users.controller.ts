/* services/iam-service/src/iam/controllers/users.controller.ts */

import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateUserDto, UpdateUserDto } from '../dto/users.dto.js';
import { AssignUserRoleDto } from '../dto/roles.dto.js';
import { RolesService } from '../services/roles.service.js';
import { UsersService } from '../services/users.service.js';

type RequestWithAuthContext = {
  context?: {
    auth?: { userId: string; tenantId?: string; outletIds?: string[] };
  };
};

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@RequirePermissions('user:manage')
@Controller('users')
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly roles: RolesService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a user' })
  async create(@Body() dto: CreateUserDto) {
    return await this.users.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List users (paginated)' })
  async list(@Query() query: PaginationQueryDto) {
    return await this.users.list({ page: query.page, pageSize: query.pageSize });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user' })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return await this.users.update(id, dto);
  }

  @Post(':id/disable')
  @ApiOperation({ summary: 'Disable a user' })
  async disable(@Param('id') id: string) {
    return await this.users.disable(id);
  }

  @Post(':id/roles')
  @ApiOperation({ summary: 'Assign role to user (scoped)' })
  async assignRole(
    @Param('id') userId: string,
    @Body() dto: AssignUserRoleDto,
    @Req() req: RequestWithAuthContext,
  ) {
    const auth = req.context?.auth;
    return await this.roles.assignRoleToUser({
      userId,
      roleId: dto.roleId,
      scopeId: dto.scopeId,
      ...(auth?.tenantId ? { actorTenantId: auth.tenantId } : {}),
      ...(auth?.outletIds ? { actorOutletIds: auth.outletIds } : {}),
    });
  }
}
