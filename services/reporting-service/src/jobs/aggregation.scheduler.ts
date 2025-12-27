import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import { defaultBusinessDate } from './date.utils.js';
import { JobRunner } from './job-runner.js';

function parseBooleanEnv(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on') return true;
  if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off') return false;
  return defaultValue;
}

function parseCsv(value: string | undefined): string[] {
  const v = (value ?? '').trim();
  if (!v) return [];
  return v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

@Injectable()
export class AggregationScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'reporting-service' }).child({
    component: 'aggregation-scheduler',
  });

  private timer: NodeJS.Timeout | undefined;

  constructor(private readonly runner: JobRunner) {}

  onModuleInit(): void {
    const enabled = parseBooleanEnv(process.env.AGGREGATION_ENABLED, false);
    if (!enabled) return;

    const tenantId = (process.env.AGGREGATION_TENANT_ID ?? '').trim();
    const outletIds = parseCsv(process.env.AGGREGATION_OUTLET_IDS);

    if (!tenantId || !outletIds.length) {
      this.logger.warn('aggregation.scheduler.disabled_missing_config', {
        hasTenantId: Boolean(tenantId),
        outletCount: outletIds.length,
      });
      return;
    }

    const backfillDays = Number(process.env.AGGREGATION_BACKFILL_DAYS ?? '0');
    const safeBackfillDays = Number.isFinite(backfillDays) ? Math.max(0, Math.floor(backfillDays)) : 0;

    const tick = async () => {
      const businessDate = defaultBusinessDate();
      try {
        this.logger.info('aggregation.scheduler.tick', { tenantId, outletCount: outletIds.length });
        await this.runner.runDailyAggregation({ tenantId, outletIds, businessDate, backfillDays: safeBackfillDays });
      } catch (error) {
        this.logger.error('aggregation.scheduler.tick_failed', { error });
      }
    };

    void tick();
    this.timer = setInterval(() => void tick(), 24 * 60 * 60 * 1000);
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
