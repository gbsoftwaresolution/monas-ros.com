import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { CATALOG_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateItemDto, UpdateItemDto } from '../dto/items.dto.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { ItemsService } from '../services/items.service.js';

@ApiTags('catalog/items')
@ApiBearerAuth()
@Controller('items')
@UseGuards(PermissionGuard)
export class ItemsController {
  constructor(private readonly items: ItemsService) {}

  @Post()
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Create item' })
  async create(@Body() dto: CreateItemDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.items.create({ tenantId: scope.tenantId, outletId: scope.outletId, dto });
  }

  @Get()
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List items' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.items.list({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get item by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.items.getById({ tenantId: scope.tenantId, outletId: scope.outletId, id });
  }

  @Patch(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Update item' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateItemDto,
    @Req() req: RequestWithContext,
  ) {
    const scope = requireActorScope(req);
    return await this.items.update({ tenantId: scope.tenantId, outletId: scope.outletId, id, dto });
  }

  @Post(':id/archive')
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Archive item' })
  async archive(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.items.archive({ tenantId: scope.tenantId, outletId: scope.outletId, id });
  }
}
