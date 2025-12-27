/* services/tenant-service/src/tenancy/controllers/outlets.controller.ts */

import { Body, Controller, Get, Param, Patch, Post, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OutletStatus, TaxRegime } from '../../generated/prisma/index.js';

import type { RequestWithContext } from '../../common/request-context.js';

import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateOutletDto, UpdateOutletSettingsDto } from '../dto/outlets.dto.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { OutletsService } from '../services/outlets.service.js';

@ApiTags('outlets')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@RequirePermissions('outlet:manage')
@Controller('outlets')
export class OutletsController {
  constructor(private readonly outlets: OutletsService) {}

  @Post()
  @ApiOperation({ summary: 'Create an outlet' })
  async create(@Body() dto: CreateOutletDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.outlets.create({
      actor,
      brandId: dto.brandId,
      name: dto.name,
      country: dto.country,
      timezone: dto.timezone,
      currency: dto.currency,
      taxRegime: dto.taxRegime as TaxRegime,
      ...(dto.status ? { status: dto.status as OutletStatus } : {}),
    });
  }

  @Get()
  @ApiOperation({ summary: 'List outlets (paginated)' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.outlets.list({ actor, page: query.page, pageSize: query.pageSize });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get outlet by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.outlets.getById({ actor, id });
  }

  @Patch(':id/settings')
  @ApiOperation({ summary: 'Update outlet settings' })
  async updateSettings(
    @Param('id') id: string,
    @Body() dto: UpdateOutletSettingsDto,
    @Req() req: RequestWithContext,
  ) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.outlets.updateSettings({
      actor,
      id,
      ...(dto.country ? { country: dto.country } : {}),
      ...(dto.timezone ? { timezone: dto.timezone } : {}),
      ...(dto.currency ? { currency: dto.currency } : {}),
      ...(dto.taxRegime ? { taxRegime: dto.taxRegime as TaxRegime } : {}),
    });
  }
}
