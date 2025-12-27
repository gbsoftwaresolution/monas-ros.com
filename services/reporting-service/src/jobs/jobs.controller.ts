import { BadRequestException, Controller, Post, Query, Req, UseGuards } from '@nestjs/common';

import type { RequestWithContext } from '../common/request-context.js';

import { PermissionGuard } from '../reporting/guards/permission.guard.js';
import { RequirePermissions } from '../reporting/guards/permissions.decorator.js';
import { REPORTING_PERMISSIONS } from '../reporting/constants/permissions.js';

import { isIsoDate, parseIsoDateToUtcStart } from './date.utils.js';
import { JobRunner } from './job-runner.js';

@Controller('/jobs')
@UseGuards(PermissionGuard)
export class JobsController {
  constructor(private readonly runner: JobRunner) {}

  @Post('/aggregate')
  @RequirePermissions(REPORTING_PERMISSIONS.ADMIN)
  async aggregate(@Req() req: RequestWithContext, @Query('date') date: string) {
    if (!date || !isIsoDate(date)) throw new BadRequestException('date must be YYYY-MM-DD');

    const auth = req.context?.auth;
    if (!auth?.tenantId) throw new BadRequestException('tenantId missing in auth context');
    if (!auth?.outletIds?.length) throw new BadRequestException('outletIds missing in auth context');

    const businessDate = parseIsoDateToUtcStart(date);

    return await this.runner.runDailyAggregation({
      tenantId: auth.tenantId,
      outletIds: auth.outletIds,
      businessDate,
    });
  }
}
