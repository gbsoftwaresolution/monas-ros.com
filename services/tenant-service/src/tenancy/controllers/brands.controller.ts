/* services/tenant-service/src/tenancy/controllers/brands.controller.ts */

import { Body, Controller, Get, Post, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateBrandDto } from '../dto/brands.dto.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { BrandsService } from '../services/brands.service.js';

@ApiTags('brands')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@RequirePermissions('tenant:manage')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brands: BrandsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a brand' })
  async create(@Body() dto: CreateBrandDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.brands.create({ actor, name: dto.name });
  }

  @Get()
  @ApiOperation({ summary: 'List brands (paginated)' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.brands.list({ actor, page: query.page, pageSize: query.pageSize });
  }
}
