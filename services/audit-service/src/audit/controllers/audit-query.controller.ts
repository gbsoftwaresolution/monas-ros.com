/* services/audit-service/src/audit/controllers/audit-query.controller.ts */

import {
  Controller,
  Get,
  Param,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { QueryAuditEventsDto } from '../dto/query-audit.dto.js';
import { AuditQueryService } from '../services/audit-query.service.js';

@ApiTags('audit')
@ApiBearerAuth()
@UseGuards(PermissionGuard)
@RequirePermissions('audit:view')
@Controller('audit-events')
export class AuditQueryController {
  constructor(private readonly audit: AuditQueryService) {}

  @Get()
  @ApiOperation({ summary: 'List audit events (paginated, filtered)' })
  async list(@Query() query: QueryAuditEventsDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.audit.list({
      actor,
      page: query.page,
      pageSize: query.pageSize,
      ...(query.tenantId ? { tenantId: query.tenantId } : {}),
      ...(query.occurredFrom ? { occurredFrom: query.occurredFrom } : {}),
      ...(query.occurredTo ? { occurredTo: query.occurredTo } : {}),
      ...(query.actorUserId ? { actorUserId: query.actorUserId } : {}),
      ...(query.action ? { action: query.action } : {}),
      ...(query.resourceType ? { resourceType: query.resourceType } : {}),
      ...(query.resourceId ? { resourceId: query.resourceId } : {}),
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get audit event by id (tenant-scoped)' })
  async get(
    @Param('id') id: string,
    @Query('tenantId') tenantId: string | undefined,
    @Req() req: RequestWithContext,
  ) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.audit.getById({ actor, id, ...(tenantId ? { tenantId } : {}) });
  }
}
