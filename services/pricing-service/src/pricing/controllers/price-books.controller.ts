import { Controller, Get, Param, Post, Query, Req, UseGuards, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { PRICING_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreatePriceBookDto } from '../dto/price-books.dto.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { PriceBooksService } from '../services/price-books.service.js';

@ApiTags('pricing/price-books')
@ApiBearerAuth()
@Controller('price-books')
@UseGuards(PermissionGuard)
export class PriceBooksController {
  constructor(private readonly priceBooks: PriceBooksService) {}

  @Post()
  @RequirePermissions(PRICING_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Create price book' })
  async create(@Body() dto: CreatePriceBookDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.priceBooks.create({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      dto,
    });
  }

  @Get()
  @RequirePermissions(PRICING_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List price books' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.priceBooks.list({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':id')
  @RequirePermissions(PRICING_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get price book by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.priceBooks.getById({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
    });
  }

  @Post(':id/activate')
  @RequirePermissions(PRICING_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Activate price book' })
  async activate(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.priceBooks.activate({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
    });
  }

  @Post(':id/deactivate')
  @RequirePermissions(PRICING_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Deactivate price book' })
  async deactivate(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.priceBooks.deactivate({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
    });
  }
}
