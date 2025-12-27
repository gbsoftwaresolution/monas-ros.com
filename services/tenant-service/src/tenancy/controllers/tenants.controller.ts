/* services/tenant-service/src/tenancy/controllers/tenants.controller.ts */

import { Body, Controller, Get, Param, Post, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TenantStatus } from '../../generated/prisma/index.js';

import type { RequestWithContext } from '../../common/request-context.js';

import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateTenantDto } from '../dto/tenants.dto.js';
import { TenantsService } from '../services/tenants.service.js';

@ApiTags('tenants')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@RequirePermissions('tenant:manage')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenants: TenantsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a tenant (bootstrap)' })
  async create(@Body() dto: CreateTenantDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.tenants.create({
      actor,
      name: dto.name,
      country: dto.country,
      currency: dto.currency,
      timezone: dto.timezone,
      ...(dto.status ? { status: dto.status as TenantStatus } : {}),
    });
  }

  @Get()
  @ApiOperation({ summary: 'List tenants (paginated)' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.tenants.list({ actor, page: query.page, pageSize: query.pageSize });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get tenant by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.tenants.getById({ actor, id });
  }
}
