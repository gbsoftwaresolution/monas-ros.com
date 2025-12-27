import { Body, Controller, Param, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiParam, ApiTags } from '@nestjs/swagger';

import type { RequestWithContext } from '../../common/request-context.js';

import { ORDER_PERMISSIONS } from '../constants/permissions.js';
import { RequirePermissions } from '../guards/permissions.decorator.js';
import { CancelOrderDto } from '../dto/cancel-order.dto.js';
import { PayOrderDto } from '../dto/pay-order.dto.js';
import { OrderTransitionService } from '../services/order-transition.service.js';

@ApiTags('order-transitions')
@ApiBearerAuth()
@Controller()
export class OrderTransitionController {
  constructor(private readonly transitions: OrderTransitionService) {}

  @Post('orders/:id/place')
  @RequirePermissions(ORDER_PERMISSIONS.PLACE)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiParam({ name: 'id' })
  async place(@Req() req: RequestWithContext, @Param('id') id: string): Promise<unknown> {
    return await this.transitions.place(req, { id });
  }

  @Post('orders/:id/pay')
  @RequirePermissions(ORDER_PERMISSIONS.PAY)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiParam({ name: 'id' })
  async pay(
    @Req() req: RequestWithContext,
    @Param('id') id: string,
    @Body() body: PayOrderDto,
  ): Promise<unknown> {
    return await this.transitions.pay(req, { id, paymentIntentId: body.paymentIntentId });
  }

  @Post('orders/:id/cancel')
  @RequirePermissions(ORDER_PERMISSIONS.CANCEL)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiParam({ name: 'id' })
  async cancel(
    @Req() req: RequestWithContext,
    @Param('id') id: string,
    @Body() body: CancelOrderDto,
  ): Promise<unknown> {
    return await this.transitions.cancel(req, body.reason ? { id, reason: body.reason } : { id });
  }
}
