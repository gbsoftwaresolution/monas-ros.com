import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { CATALOG_PERMISSIONS } from '../constants/permissions.js';
import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateModifierGroupDto, UpdateModifierGroupDto } from '../dto/modifier-groups.dto.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { ModifierGroupsService } from '../services/modifier-groups.service.js';

@ApiTags('catalog/modifier-groups')
@ApiBearerAuth()
@Controller('modifier-groups')
@UseGuards(PermissionGuard)
export class ModifierGroupsController {
  constructor(private readonly groups: ModifierGroupsService) {}

  @Post()
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Create modifier group' })
  async create(@Body() dto: CreateModifierGroupDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.groups.create({ tenantId: scope.tenantId, outletId: scope.outletId, dto });
  }

  @Get()
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List modifier groups' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.groups.list({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get modifier group by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.groups.getById({ tenantId: scope.tenantId, outletId: scope.outletId, id });
  }

  @Patch(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Update modifier group' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateModifierGroupDto,
    @Req() req: RequestWithContext,
  ) {
    const scope = requireActorScope(req);
    return await this.groups.update({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
      dto,
    });
  }
}
