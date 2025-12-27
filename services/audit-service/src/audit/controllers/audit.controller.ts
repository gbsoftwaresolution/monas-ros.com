/* services/audit-service/src/audit/controllers/audit.controller.ts */

import { Body, Controller, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { InternalAllowed } from '../../auth/internal.decorator.js';
import { InternalGuard } from '../guards/internal.guard.js';
import { CreateAuditEventDto } from '../dto/create-audit-event.dto.js';
import { AuditService } from '../services/audit.service.js';

@ApiTags('internal/audit')
@ApiBearerAuth()
@Controller('audit-events')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Post()
  @InternalAllowed()
  @UseGuards(InternalGuard)
  @ApiOperation({ summary: 'Append audit event (internal)' })
  async append(@Body() dto: CreateAuditEventDto, @Req() req: RequestWithContext) {
    const actor = req.context?.auth;
    if (!actor) throw new UnauthorizedException('Missing auth context');

    return await this.audit.append({
      actor,
      tenantId: dto.tenantId,
      actorUserId: dto.actorUserId ?? null,
      action: dto.action,
      resourceType: dto.resourceType,
      resourceId: dto.resourceId ?? null,
      payload: dto.payload,
    });
  }
}
