import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';

import { DailySalesSummaryRepository } from '../reporting/repositories/daily-sales-summary.repository.js';
import { ItemSalesSummaryRepository } from '../reporting/repositories/item-sales-summary.repository.js';
import { TaxSummaryRepository } from '../reporting/repositories/tax-summary.repository.js';
import { PaymentSummaryRepository } from '../reporting/repositories/payment-summary.repository.js';
import { KitchenKpiSummaryRepository } from '../reporting/repositories/kitchen-kpi-summary.repository.js';
import { PermissionGuard } from '../reporting/guards/permission.guard.js';

import { JobsController } from './jobs.controller.js';
import { AggregationScheduler } from './aggregation.scheduler.js';
import { DailyAggregationJob } from './daily-aggregation.job.js';
import { JobRunner } from './job-runner.js';
import { NullReportingSourceDataProvider, REPORTING_SOURCE_DATA_PROVIDER } from './source-data.provider.js';

@Module({
  imports: [DatabaseModule],
  controllers: [JobsController],
  providers: [
    AggregationScheduler,
    DailyAggregationJob,
    JobRunner,
    PermissionGuard,
    DailySalesSummaryRepository,
    ItemSalesSummaryRepository,
    TaxSummaryRepository,
    PaymentSummaryRepository,
    KitchenKpiSummaryRepository,
    { provide: REPORTING_SOURCE_DATA_PROVIDER, useClass: NullReportingSourceDataProvider },
  ],
  exports: [JobRunner],
})
export class JobsModule {}
