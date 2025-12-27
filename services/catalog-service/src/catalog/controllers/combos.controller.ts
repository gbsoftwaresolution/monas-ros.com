import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { CATALOG_PERMISSIONS } from '../constants/permissions.js';
import { PaginationQueryDto } from '../dto/pagination.dto.js';
import { CreateComboDto, UpdateComboDto } from '../dto/combos.dto.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { CombosService } from '../services/combos.service.js';

@ApiTags('catalog/combos')
@ApiBearerAuth()
@Controller('combos')
@UseGuards(PermissionGuard)
export class CombosController {
  constructor(private readonly combos: CombosService) {}

  @Post()
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Create combo' })
  async create(@Body() dto: CreateComboDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.combos.create({ tenantId: scope.tenantId, outletId: scope.outletId, dto });
  }

  @Get()
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List combos' })
  async list(@Query() query: PaginationQueryDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.combos.list({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get combo by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.combos.getById({ tenantId: scope.tenantId, outletId: scope.outletId, id });
  }

  @Patch(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Update combo' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateComboDto,
    @Req() req: RequestWithContext,
  ) {
    const scope = requireActorScope(req);
    return await this.combos.update({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
      dto,
    });
  }
}
