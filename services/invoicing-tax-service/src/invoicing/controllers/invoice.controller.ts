import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { INVOICING_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';

import { IssueInvoiceDto } from '../dto/issue-invoice.dto.js';
import { VoidInvoiceDto } from '../dto/void-invoice.dto.js';
import { ListInvoicesQueryDto } from '../dto/list-invoices.dto.js';
import { InvoiceService } from '../services/invoice.service.js';

@ApiTags('invoices')
@ApiBearerAuth()
@Controller('invoices')
@UseGuards(PermissionGuard)
export class InvoiceController {
  constructor(private readonly invoices: InvoiceService) {}

  @Post('issue')
  @RequirePermissions(INVOICING_PERMISSIONS.ISSUE)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiOperation({ summary: 'Issue invoice from PAID order' })
  async issue(@Body() dto: IssueInvoiceDto, @Req() req: RequestWithContext) {
    return await this.invoices.issueFromOrder({ dto, req });
  }

  @Post(':id/void')
  @RequirePermissions(INVOICING_PERMISSIONS.VOID)
  @ApiOperation({ summary: 'Void an ISSUED invoice' })
  async void(@Param('id') id: string, @Body() dto: VoidInvoiceDto, @Req() req: RequestWithContext) {
    return await this.invoices.void({ id, dto, req });
  }

  @Get(':id')
  @RequirePermissions(INVOICING_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'Get invoice by id' })
  async get(@Param('id') id: string, @Req() req: RequestWithContext) {
    return await this.invoices.getById({ id, req });
  }

  @Get()
  @RequirePermissions(INVOICING_PERMISSIONS.VIEW)
  @ApiOperation({ summary: 'List invoices by outlet/date range' })
  async list(@Query() query: ListInvoicesQueryDto, @Req() req: RequestWithContext) {
    return await this.invoices.list({ query, req });
  }
}
