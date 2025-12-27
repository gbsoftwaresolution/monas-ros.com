# libs/observability

Structured logging + request context helpers for backend services.

## Logging standard (MVP)

Every log line is **single-line JSON** and includes:

- `timestamp` (ISO)
- `level` (`error` | `warn` | `info` | `debug`)
- `service`
- `environment`
- `correlationId`
- `message`

When available, request context also includes:

- `tenantId`
- `outletId`

### Configuration

- `LOG_LEVEL`: `error|warn|info|debug` (default: `info`)
- `APP_ENV` (fallback: `NODE_ENV`, default: `development`)

### Secret safety

Known sensitive keys are redacted by default (e.g. `password`, `token`, `authorization`, `cookie`, card fields).

## Usage

```ts
import {
  createCorrelationId,
  createLogger,
  runWithRequestContext,
  type RequestLogContext,
} from '@monas-ros/observability';

const logger = createLogger({ service: 'iam-service' });

function handleRequest(req: { headers?: Record<string, string | undefined> }) {
  const correlationId = req.headers?.['x-correlation-id'] ?? createCorrelationId();

  const ctx: RequestLogContext = {
    correlationId,
    tenantId: undefined,
    outletId: undefined,
  };

  return runWithRequestContext(ctx, () => {
    logger.info('request.start', { path: '/healthz' });
    // ... do work
    logger.info('request.end');
  });
}
```

## Tracing (A3-02)

This library provides a minimal OpenTelemetry setup + helpers.

### Configuration

- `TRACING_ENABLED`: `true|false` (default: `true`)

### Minimal setup

```ts
import { createHttpTracingMiddleware, initTracing, withSpan } from '@monas-ros/observability';

initTracing({ service: 'iam-service' });

// Express/NestJS-compatible middleware signature.
const httpTracing = createHttpTracingMiddleware({ tracerName: 'iam-service' });

async function doWork() {
  await withSpan('iam-service', 'internal.operation', async (span) => {
    span.setAttribute('op', 'example');
    // Never attach secrets or raw payloads as span attributes.
  });
}
```

## Metrics (A3-03)

Prometheus-compatible `/metrics` endpoint + standard HTTP request metrics:

- `http_request_count`
- `http_request_duration_seconds`
- `http_request_errors`

Labels are low-cardinality and avoid sensitive data:

- `service`, `route` (normalized), `method`, `status` (class like `2xx`)

### Configuration

- `METRICS_ENABLED`: `true|false` (default: `true`)

### Minimal setup

```ts
import {
  createMetricsHandler,
  createMetricsMiddleware,
  initMetrics,
} from '@monas-ros/observability';

initMetrics();

const metricsMiddleware = createMetricsMiddleware({ service: 'iam-service' });
const metricsHandler = createMetricsHandler();

// Express-ish example:
// app.use(metricsMiddleware);
// app.get('/metrics', metricsHandler);
```

## Health & Readiness (A3-04)

Standard endpoints:

- `GET /healthz` (liveness)
- `GET /readyz` (readiness)

### Configuration

- `HEALTH_ENABLED`: `true|false` (default: `true`)
- `READINESS_ENABLED`: `true|false` (default: `true`)

### Minimal setup

```ts
import { createHealthHandler, createReadinessHandler } from '@monas-ros/observability';

const healthz = createHealthHandler({ service: 'iam-service' });
const readyz = createReadinessHandler({
  service: 'iam-service',
  checks: [{ name: 'db', check: async () => true }],
});

// Express-ish example:
// app.get('/healthz', healthz);
// app.get('/readyz', readyz);
```
