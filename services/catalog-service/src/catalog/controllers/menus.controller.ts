import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { CATALOG_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import type { CreateMenuDto, UpdateMenuDto } from '../dto/menus.dto.js';
import { requireActorScope } from '../services/auth-scope.util.js';
import { MenusService } from '../services/menus.service.js';

@ApiTags('catalog/menus')
@ApiBearerAuth()
@Controller('menus')
@UseGuards(PermissionGuard)
export class MenusController {
  constructor(private readonly menus: MenusService) {}

  @Post()
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Create menu (draft)' })
  async create(@Body() dto: CreateMenuDto, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.menus.create({ tenantId: scope.tenantId, outletId: scope.outletId, dto });
  }

  @Patch(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Update menu composition (draft)' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMenuDto,
    @Req() req: RequestWithContext,
  ) {
    const scope = requireActorScope(req);
    return await this.menus.update({ tenantId: scope.tenantId, outletId: scope.outletId, id, dto });
  }

  @Get(':id')
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get draft menu by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.menus.getDraftById({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
    });
  }

  @Post(':id/publish')
  @RequirePermissions(CATALOG_PERMISSIONS.MANAGE)
  @ApiOperation({ summary: 'Publish menu (creates immutable version snapshot)' })
  async publish(@Param('id') id: string, @Req() req: RequestWithContext) {
    const scope = requireActorScope(req);
    return await this.menus.publish({ tenantId: scope.tenantId, outletId: scope.outletId, id });
  }

  @Get(':id/versions/:version')
  @RequirePermissions(CATALOG_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get published menu by version' })
  async getVersion(
    @Param('id') id: string,
    @Param('version', ParseIntPipe) version: number,
    @Req() req: RequestWithContext,
  ) {
    const scope = requireActorScope(req);
    return await this.menus.getVersion({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      id,
      version,
    });
  }
}
