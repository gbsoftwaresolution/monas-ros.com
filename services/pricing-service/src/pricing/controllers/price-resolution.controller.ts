import { Body, Controller, ForbiddenException, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { PRICING_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { ResolvePriceBatchDto, ResolvePriceDto } from '../dto/resolve-price.dto.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { PriceResolutionService } from '../services/price-resolution.service.js';

@ApiTags('pricing/prices')
@ApiBearerAuth()
@Controller('prices')
@UseGuards(PermissionGuard)
export class PriceResolutionController {
  constructor(private readonly resolution: PriceResolutionService) {}

  @Post('resolve')
  @RequirePermissions(PRICING_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Resolve price for a single item' })
  async resolve(@Body() dto: ResolvePriceDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    if (dto.outletId !== scope.outletId) throw new ForbiddenException('Forbidden');

    return await this.resolution.resolveOne({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      channel: dto.channel,
      itemId: dto.itemId,
    });
  }

  @Post('resolve/batch')
  @RequirePermissions(PRICING_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Resolve prices for multiple items' })
  async resolveBatch(@Body() dto: ResolvePriceBatchDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    if (dto.outletId !== scope.outletId) throw new ForbiddenException('Forbidden');

    return await this.resolution.resolveBatch({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      channel: dto.channel,
      itemIds: dto.itemIds,
    });
  }
}
