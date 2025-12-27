import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { CATALOG_PERMISSIONS } from '../constants/permissions.js';
import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateModifierDto, UpdateModifierDto } from '../dto/modifiers.dto.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { ModifiersService } from '../services/modifiers.service.js';

@ApiTags('catalog/modifiers')
@ApiBearerAuth()
@Controller('modifiers')
@UseGuards(PermissionGuard)
export class ModifiersController {
  constructor(private readonly modifiers: ModifiersService) {}

  @Post()
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Create modifier' })
  async create(@Body() dto: CreateModifierDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.modifiers.create({ tenantId: scope.tenantId, outletId: scope.outletId, dto });
  }

  @Get()
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List modifiers' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.modifiers.list({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get modifier by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.modifiers.getById({ tenantId: scope.tenantId, outletId: scope.outletId, id });
  }

  @Patch(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Update modifier' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateModifierDto,
    @Req() req: RequestWithContext,
  ) {
    const scope = requireActorScope(req);
    return await this.modifiers.update({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
      dto,
    });
  }
}
