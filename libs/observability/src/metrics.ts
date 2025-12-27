/* libs/observability/src/metrics.ts */

import client from 'prom-client';

export type MetricsOptions = {
  service: string;
  enabled?: boolean;
};

export type MetricsMiddleware = (
  req: { method?: string; url?: string; route?: { path?: string } },
  res: {
    statusCode?: number;
    setHeader?: (name: string, value: string) => void;
    end?: (body?: string) => void;
    on?: (event: string, cb: () => void) => void;
  },
  next: (err?: unknown) => void,
) => void;

export type MetricsHandler = (
  req: unknown,
  res: { setHeader?: (name: string, value: string) => void; end?: (body?: string) => void },
) => Promise<void> | void;

let metricsInitialized = false;

function parseBooleanEnv(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on')
    return true;
  if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off')
    return false;
  return defaultValue;
}

export function isMetricsEnabled(): boolean {
  return parseBooleanEnv(process.env.METRICS_ENABLED, true);
}

function normalizeRoute(input: string): string {
  // Keep label cardinality low.
  // - Strip query string
  // - Replace obvious IDs (uuid, numbers) with ':id'
  const pathOnly = input.split('?')[0] ?? '/';
  const parts = pathOnly.split('/').filter(Boolean);
  const normalized = parts.map((part) => {
    if (/^\d+$/.test(part)) return ':id';
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(part))
      return ':id';
    if (/^[0-9a-f]{16,}$/i.test(part)) return ':id';
    return part;
  });
  return `/${normalized.join('/')}`;
}

function statusLabel(statusCode: number | undefined): string {
  if (typeof statusCode !== 'number' || !Number.isFinite(statusCode)) return 'unknown';
  const klass = Math.floor(statusCode / 100);
  if (klass >= 1 && klass <= 5) return `${klass}xx`;
  return String(statusCode);
}

const register = client.register;

const requestCount = new client.Counter({
  name: 'http_request_count',
  help: 'Total number of HTTP requests',
  labelNames: ['service', 'route', 'method', 'status'] as const,
});

const requestErrors = new client.Counter({
  name: 'http_request_errors',
  help: 'Total number of errored HTTP requests (5xx)',
  labelNames: ['service', 'route', 'method', 'status'] as const,
});

const requestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['service', 'route', 'method', 'status'] as const,
  // Minimal, broadly useful buckets.
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

export function initMetrics(): { enabled: boolean } {
  if (!isMetricsEnabled()) return { enabled: false };

  if (metricsInitialized) return { enabled: true };

  client.collectDefaultMetrics();
  metricsInitialized = true;
  return { enabled: true };
}

export function createMetricsMiddleware(options: MetricsOptions): MetricsMiddleware {
  if (!options.service) throw new Error('createMetricsMiddleware: options.service is required');

  const enabled = options.enabled ?? isMetricsEnabled();
  if (enabled) initMetrics();

  return (req, res, next) => {
    if (!enabled) {
      next();
      return;
    }

    const start = process.hrtime.bigint();
    const method = (req.method ?? 'GET').toUpperCase();

    const candidateRoute = req.route?.path ?? req.url ?? '/';
    const route = normalizeRoute(candidateRoute);

    const observe = () => {
      const elapsedNs = process.hrtime.bigint() - start;
      const seconds = Number(elapsedNs) / 1_000_000_000;
      const status = statusLabel(res.statusCode);

      requestCount.inc({ service: options.service, route, method, status });
      requestDuration.observe({ service: options.service, route, method, status }, seconds);

      if (typeof res.statusCode === 'number' && res.statusCode >= 500) {
        requestErrors.inc({ service: options.service, route, method, status });
      }
    };

    res.on?.('finish', observe);
    res.on?.('close', observe);

    try {
      next();
    } catch (error) {
      // We don't know the final status, but count this as an error.
      requestErrors.inc({ service: options.service, route, method, status: 'unknown' });
      throw error;
    }
  };
}

export function createMetricsHandler(options?: { enabled?: boolean }): MetricsHandler {
  const enabled = options?.enabled ?? isMetricsEnabled();
  if (enabled) initMetrics();

  return async (_req, res) => {
    if (!enabled) {
      res.setHeader?.('content-type', 'text/plain; version=0.0.4; charset=utf-8');
      res.end?.('# metrics disabled\n');
      return;
    }

    res.setHeader?.('content-type', register.contentType);
    res.end?.(await register.metrics());
  };
}
