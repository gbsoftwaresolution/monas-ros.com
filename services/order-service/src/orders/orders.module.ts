/* services/order-service/src/orders/orders.module.ts */

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { DatabaseModule } from '../database/database.module.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { IdempotencyKeysRepository } from './repositories/idempotency-keys.repository.js';
import { OrderLinesRepository } from './repositories/order-lines.repository.js';
import { OrdersRepository } from './repositories/orders.repository.js';

import { OrderController } from './controllers/order.controller.js';
import { OrderTransitionController } from './controllers/order-transition.controller.js';
import { IdempotencyService } from './services/idempotency.service.js';
import { OrderDomainEvents } from './services/order-domain-events.js';
import { OrderService } from './services/order.service.js';
import { OrderTransitionService } from './services/order-transition.service.js';
import { TotalsService } from './services/totals.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [OrderController, OrderTransitionController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
    OrdersRepository,
    OrderLinesRepository,
    IdempotencyKeysRepository,
    TotalsService,
    IdempotencyService,
    OrderDomainEvents,
    OrderService,
    OrderTransitionService,
  ],
  exports: [
    OrdersRepository,
    OrderLinesRepository,
    IdempotencyKeysRepository,
    TotalsService,
    IdempotencyService,
    OrderDomainEvents,
    OrderService,
    OrderTransitionService,
  ],
})
export class OrdersModule {}
