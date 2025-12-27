/* services/invoicing-tax-service/src/metrics/metrics.controller.ts */

import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';

import { createMetricsHandler } from '@monas-ros/observability';

import { Public } from '../auth/public.decorator.js';

@Public()
@Controller()
export class MetricsController {
  @Get('/metrics')
  async metrics(@Res() res: Response): Promise<void> {
    await createMetricsHandler()(undefined, res);
  }
}
