import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiHeader,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { PAYMENT_PERMISSIONS } from '../constants/permissions.js';
import { PermissionGuard } from '../guards/permission.guard.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { CreateRefundDto, RefundListResponseDto, RefundResponseDto } from '../dto/refund.dto.js';
import { RefundService } from '../services/refund.service.js';

@ApiTags('refunds')
@ApiBearerAuth()
@Controller('refunds')
@UseGuards(PermissionGuard)
export class RefundController {
  constructor(private readonly service: RefundService) {}

  @Post()
  @RequirePermissions(PAYMENT_PERMISSIONS.REFUND)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiCreatedResponse({ type: RefundResponseDto })
  async create(
    @Req() req: RequestWithContext,
    @Body() body: CreateRefundDto,
  ): Promise<RefundResponseDto> {
    const refund = await this.service.create(req, body);
    return { refund };
  }

  @Get(':id')
  @RequirePermissions(PAYMENT_PERMISSIONS.VIEW)
  @ApiParam({ name: 'id', required: true })
  @ApiOkResponse({ type: RefundResponseDto })
  async getById(
    @Req() req: RequestWithContext,
    @Param('id') id: string,
  ): Promise<RefundResponseDto> {
    const refund = await this.service.getById(req, { id });
    return { refund };
  }

  @Get()
  @RequirePermissions(PAYMENT_PERMISSIONS.VIEW)
  @ApiOkResponse({ type: RefundListResponseDto })
  async list(
    @Req() req: RequestWithContext,
    @Query('paymentChargeId') paymentChargeId?: string,
    @Query('paymentIntentId') paymentIntentId?: string,
    @Query('orderId') orderId?: string,
    @Query('take') take?: string,
    @Query('skip') skip?: string,
  ): Promise<RefundListResponseDto> {
    const items = await this.service.list(req, {
      ...(paymentChargeId ? { paymentChargeId } : {}),
      ...(paymentIntentId ? { paymentIntentId } : {}),
      ...(orderId ? { orderId } : {}),
      take: take ? Number(take) : 50,
      skip: skip ? Number(skip) : 0,
    });

    return { items };
  }
}
