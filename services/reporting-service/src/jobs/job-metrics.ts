import client from 'prom-client';

type JobLabel = 'job';

function getOrCreateCounter(name: string, help: string) {
  const existing = client.register.getSingleMetric(name);
  if (existing) return existing as client.Counter<JobLabel>;

  return new client.Counter({
    name,
    help,
    labelNames: ['job'] as const,
  });
}

function getOrCreateHistogram(name: string, help: string) {
  const existing = client.register.getSingleMetric(name);
  if (existing) return existing as client.Histogram<JobLabel>;

  return new client.Histogram({
    name,
    help,
    labelNames: ['job'] as const,
    buckets: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30, 60, 120, 300],
  });
}

export const jobDurationSeconds = getOrCreateHistogram(
  'job_duration_seconds',
  'Job duration in seconds',
);

export const jobSuccessTotal = getOrCreateCounter(
  'job_success_total',
  'Total number of successful jobs',
);

export const jobFailureTotal = getOrCreateCounter(
  'job_failure_total',
  'Total number of failed jobs',
);
