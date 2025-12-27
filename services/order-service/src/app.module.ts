/* services/order-service/src/app.module.ts */

import { Module, type MiddlewareConsumer, type NestModule } from '@nestjs/common';

import {
  createHttpTracingMiddleware,
  createMetricsMiddleware,
  initTracing,
} from '@monas-ros/observability';

import { AuthModule } from './auth/auth.module.js';
import { correlationIdMiddleware } from './common/middleware/correlation-id.middleware.js';
import { DatabaseModule } from './database/database.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { AppController } from './app.controller.js';
import { HealthController } from './health/health.controller.js';
import { MetricsController } from './metrics/metrics.controller.js';

@Module({
  imports: [AuthModule, DatabaseModule, OrdersModule],
  controllers: [AppController, HealthController, MetricsController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    const service = process.env.SERVICE_NAME ?? 'order-service';

    initTracing({ service });

    consumer
      .apply(
        correlationIdMiddleware,
        createHttpTracingMiddleware({ tracerName: service }),
        createMetricsMiddleware({ service }),
      )
      .forRoutes('*');
  }
}
