import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { InternalAllowed } from '../../auth/internal.decorator.js';
import { KITCHEN_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { InternalGuard } from '../guards/internal.guard.js';

import { CreateTicketFromOrderDto, ListTicketsQueryDto } from '../dto/tickets.dto.js';
import { TicketService } from '../services/ticket.service.js';

@ApiTags('kitchen/tickets')
@ApiBearerAuth()
@Controller('tickets')
@UseGuards(PermissionGuard)
export class TicketController {
  constructor(private readonly tickets: TicketService) {}

  @Post('from-order')
  @InternalAllowed()
  @UseGuards(InternalGuard)
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Create kitchen ticket from order (internal)' })
  async createFromOrder(@Body() dto: CreateTicketFromOrderDto, @Req() req: RequestWithContext) {
    return await this.tickets.createFromOrder({ dto, req });
  }

  @Get()
  @RequirePermissions(KITCHEN_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List active tickets (polling)' })
  async list(@Query() query: ListTicketsQueryDto, @Req() req: RequestWithContext) {
    return await this.tickets.list({ query, req });
  }

  @Get(':id')
  @RequirePermissions(KITCHEN_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get ticket details (includes items)' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    return await this.tickets.getById({ id, req });
  }

  @Post(':id/start')
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Start ticket (NEW -> IN_PROGRESS)' })
  async start(@Param('id') id: string, @Req() req: RequestWithContext) {
    return await this.tickets.transitionTicket({ id, to: 'IN_PROGRESS', req });
  }

  @Post(':id/ready')
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Mark ticket ready (IN_PROGRESS -> READY)' })
  async ready(@Param('id') id: string, @Req() req: RequestWithContext) {
    return await this.tickets.transitionTicket({ id, to: 'READY', req });
  }

  @Post(':id/complete')
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Complete ticket (READY -> COMPLETED)' })
  async complete(@Param('id') id: string, @Req() req: RequestWithContext) {
    return await this.tickets.transitionTicket({ id, to: 'COMPLETED', req });
  }

  @Post(':id/cancel')
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Cancel ticket (NEW/IN_PROGRESS/READY -> CANCELED)' })
  async cancel(@Param('id') id: string, @Req() req: RequestWithContext) {
    return await this.tickets.transitionTicket({ id, to: 'CANCELED', req });
  }

  @Post(':id/items/:itemId/start')
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Start ticket item (QUEUED -> COOKING)' })
  async startItem(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Req() req: RequestWithContext,
  ) {
    return await this.tickets.transitionItem({ ticketId: id, itemId, to: 'COOKING', req });
  }

  @Post(':id/items/:itemId/ready')
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Mark ticket item ready (COOKING -> READY)' })
  async readyItem(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Req() req: RequestWithContext,
  ) {
    return await this.tickets.transitionItem({ ticketId: id, itemId, to: 'READY', req });
  }

  @Post(':id/items/:itemId/serve')
  @RequirePermissions(KITCHEN_PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Serve ticket item (READY -> SERVED)' })
  async serveItem(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Req() req: RequestWithContext,
  ) {
    return await this.tickets.transitionItem({ ticketId: id, itemId, to: 'SERVED', req });
  }
}
