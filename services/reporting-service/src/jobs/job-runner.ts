import { Injectable } from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import { jobDurationSeconds, jobFailureTotal, jobSuccessTotal } from './job-metrics.js';
import { addUtcDays, defaultBusinessDate, formatUtcDateAsIso, parseIsoDateToUtcStart } from './date.utils.js';
import { DailyAggregationJob } from './daily-aggregation.job.js';

export type RunDailyAggregationInput = {
  tenantId: string;
  outletIds: string[];
  businessDate?: Date;
  // Number of additional days to run before businessDate (inclusive).
  backfillDays?: number;
};

export type RunDailyAggregationResult = {
  datesRun: string[];
  outletsRun: number;
  failures: { outletId: string; businessDate: string; error: string }[];
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetries<T>(fn: () => Promise<T>, retries: number): Promise<T> {
  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= retries) throw error;
      const backoffMs = 100 * 2 ** attempt;
      await sleep(backoffMs);
      attempt += 1;
    }
  }
}

@Injectable()
export class JobRunner {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'reporting-service' });

  constructor(private readonly dailyAggregationJob: DailyAggregationJob) {}

  async runDailyAggregation(input: RunDailyAggregationInput): Promise<RunDailyAggregationResult> {
    const job = 'daily-aggregation';
    const start = process.hrtime.bigint();

    const correlationId = `job-${Date.now()}`;

    const baseDate = input.businessDate ?? defaultBusinessDate();
    const backfillDays = Math.max(0, Math.floor(input.backfillDays ?? 0));

    const dates: Date[] = [];
    for (let i = 0; i <= backfillDays; i += 1) {
      dates.push(addUtcDays(baseDate, -i));
    }

    const failures: RunDailyAggregationResult['failures'] = [];

    try {
      for (const date of dates) {
        const dateIso = formatUtcDateAsIso(date);

        for (const outletId of input.outletIds) {
          try {
            await withRetries(
              async () => {
                await this.dailyAggregationJob.aggregateOutletForDate({
                  tenantId: input.tenantId,
                  outletId,
                  businessDate: date,
                  correlationId,
                });
              },
              2,
            );
          } catch (error) {
            failures.push({
              outletId,
              businessDate: dateIso,
              error: error instanceof Error ? error.message : String(error),
            });

            this.logger.error('aggregation.failed', {
              job,
              tenantId: input.tenantId,
              outletId,
              businessDate: dateIso,
              error,
            });
          }
        }
      }

      if (failures.length) {
        jobFailureTotal.inc({ job });
      } else {
        jobSuccessTotal.inc({ job });
      }

      return {
        datesRun: dates.map(formatUtcDateAsIso),
        outletsRun: input.outletIds.length,
        failures,
      };
    } finally {
      const elapsedNs = process.hrtime.bigint() - start;
      const seconds = Number(elapsedNs) / 1_000_000_000;
      jobDurationSeconds.observe({ job }, seconds);
    }
  }

  parseDate(date: string): Date {
    return parseIsoDateToUtcStart(date);
  }
}
