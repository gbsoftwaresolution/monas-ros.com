import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { ORDER_PERMISSIONS } from '../constants/permissions.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { OrderService } from '../services/order.service.js';

import { CreateOrderDto } from '../dto/create-order.dto.js';
import { PatchOrderDto } from '../dto/patch-order.dto.js';
import { AddOrderLineDto } from '../dto/add-order-line.dto.js';
import { PatchOrderLineDto } from '../dto/patch-order-line.dto.js';
import { AddOrderLineModifierDto } from '../dto/add-order-line-modifier.dto.js';
import { PatchOrderLineModifierDto } from '../dto/patch-order-line-modifier.dto.js';
import { AddOrderDiscountDto } from '../dto/add-order-discount.dto.js';

@ApiTags('orders')
@ApiBearerAuth()
@Controller()
export class OrderController {
  constructor(private readonly orders: OrderService) {}

  @Post('orders')
  @RequirePermissions(ORDER_PERMISSIONS.CREATE)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  async createOrder(
    @Req() req: RequestWithContext,
    @Body() body: CreateOrderDto,
  ): Promise<unknown> {
    return await this.orders.createOrder(req, body);
  }

  @Get('orders/:id')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiParam({ name: 'id' })
  @ApiOkResponse()
  async getOrder(@Req() req: RequestWithContext, @Param('id') id: string): Promise<unknown> {
    return await this.orders.getOrder(req, { id });
  }

  @Patch('orders/:id')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  async patchOrder(
    @Req() req: RequestWithContext,
    @Param('id') id: string,
    @Body() body: PatchOrderDto,
  ): Promise<unknown> {
    return await this.orders.patchOrder(req, { id, ...body });
  }

  @Post('orders/:id/lines')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  async addLine(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Body() body: AddOrderLineDto,
  ): Promise<unknown> {
    return await this.orders.addLine(req, { orderId, ...body });
  }

  @Patch('orders/:id/lines/:lineId')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  @ApiParam({ name: 'lineId' })
  async patchLine(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Param('lineId') lineId: string,
    @Body() body: PatchOrderLineDto,
  ): Promise<unknown> {
    return await this.orders.patchLine(req, { orderId, lineId, ...body });
  }

  @Delete('orders/:id/lines/:lineId')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  @ApiParam({ name: 'lineId' })
  async deleteLine(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Param('lineId') lineId: string,
  ): Promise<unknown> {
    return await this.orders.deleteLine(req, { orderId, lineId });
  }

  @Post('orders/:id/lines/:lineId/modifiers')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  @ApiParam({ name: 'lineId' })
  async addModifier(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Param('lineId') lineId: string,
    @Body() body: AddOrderLineModifierDto,
  ): Promise<unknown> {
    return await this.orders.addModifier(req, { orderId, lineId, ...body });
  }

  @Patch('orders/:id/lines/:lineId/modifiers/:modifierId')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  @ApiParam({ name: 'lineId' })
  @ApiParam({ name: 'modifierId' })
  async patchModifier(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Param('lineId') lineId: string,
    @Param('modifierId') modifierId: string,
    @Body() body: PatchOrderLineModifierDto,
  ): Promise<unknown> {
    return await this.orders.patchModifier(req, { orderId, lineId, modifierId, ...body });
  }

  @Delete('orders/:id/lines/:lineId/modifiers/:modifierId')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  @ApiParam({ name: 'lineId' })
  @ApiParam({ name: 'modifierId' })
  async deleteModifier(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Param('lineId') lineId: string,
    @Param('modifierId') modifierId: string,
  ): Promise<unknown> {
    return await this.orders.deleteModifier(req, { orderId, lineId, modifierId });
  }

  @Post('orders/:id/discounts')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  async addDiscount(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Body() body: AddOrderDiscountDto,
  ): Promise<unknown> {
    return await this.orders.addDiscount(req, { orderId, ...body });
  }

  @Delete('orders/:id/discounts/:discountId')
  @RequirePermissions(ORDER_PERMISSIONS.EDIT)
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiParam({ name: 'id' })
  @ApiParam({ name: 'discountId' })
  async deleteDiscount(
    @Req() req: RequestWithContext,
    @Param('id') orderId: string,
    @Param('discountId') discountId: string,
  ): Promise<unknown> {
    return await this.orders.deleteDiscount(req, { orderId, discountId });
  }
}
