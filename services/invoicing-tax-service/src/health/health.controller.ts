/* services/invoicing-tax-service/src/health/health.controller.ts */

import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';

import { Public } from '../auth/public.decorator.js';
import { createHealthHandler, createReadinessHandler } from '@monas-ros/observability';
import { DatabaseService } from '../database/database.service.js';

@Public()
@Controller()
export class HealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get('/healthz')
  healthz(@Res() res: Response): void {
    const service = process.env.SERVICE_NAME;
    createHealthHandler(service ? { service } : undefined)(undefined, res);
  }

  @Get('/readyz')
  async readyz(@Res() res: Response): Promise<void> {
    const service = process.env.SERVICE_NAME;
    const handler = createReadinessHandler({
      ...(service ? { service } : {}),
      checks: [
        {
          name: 'db',
          check: async () => this.database.ping(),
        },
      ],
    });

    await handler(undefined, res);
  }
}
