/* libs/observability/src/index.ts */

export {
  createCorrelationId,
  createLogger,
  getCorrelationId,
  getRequestContext,
  parseLogLevel,
  runWithRequestContext,
} from './logger.js';

export type {
  LogLevel,
  Logger,
  LoggerContext,
  LoggerOptions,
  RequestLogContext,
} from './logger.js';

export {
  createHttpTracingMiddleware,
  getTracer,
  initTracing,
  isTracingEnabled,
  withSpan,
} from './tracing.js';

export type { HttpTracingMiddleware, TracingInitOptions } from './tracing.js';

export {
  createMetricsHandler,
  createMetricsMiddleware,
  initMetrics,
  isMetricsEnabled,
} from './metrics.js';

export type { MetricsHandler, MetricsMiddleware, MetricsOptions } from './metrics.js';

export {
  createHealthHandler,
  createReadinessHandler,
  isHealthEnabled,
  isReadinessEnabled,
} from './health.js';

export type {
  HealthHandler,
  HealthResponse,
  HealthStatus,
  ReadinessCheck,
  ReadinessOptions,
} from './health.js';
