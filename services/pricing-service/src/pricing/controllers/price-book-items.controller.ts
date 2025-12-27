import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { PRICING_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import {
  CreatePriceBookItemDto,
  ListPriceBookItemsQueryDto,
  UpdatePriceBookItemDto,
} from '../dto/price-book-items.dto.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { PriceBookItemsService } from '../services/price-book-items.service.js';

@ApiTags('pricing/price-book-items')
@ApiBearerAuth()
@Controller('price-book-items')
@UseGuards(PermissionGuard)
export class PriceBookItemsController {
  constructor(private readonly items: PriceBookItemsService) {}

  @Post()
  @RequirePermissions(PRICING_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Create price book item' })
  async create(@Body() dto: CreatePriceBookItemDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.items.create({ tenantId: scope.tenantId, outletId: scope.outletId, dto });
  }

  @Get()
  @RequirePermissions(PRICING_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List price book items' })
  async list(@Query() query: ListPriceBookItemsQueryDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.items.list({ tenantId: scope.tenantId, outletId: scope.outletId, query });
  }

  @Patch(':id')
  @RequirePermissions(PRICING_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Update price book item' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePriceBookItemDto,
    @Req() req: RequestWithContext,
  ) {
    const scope = requireActorScope(req);
    return await this.items.update({ tenantId: scope.tenantId, outletId: scope.outletId, id, dto });
  }
}
