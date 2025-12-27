/* libs/observability/src/tracing.ts */

import {
  context,
  propagation,
  trace,
  type Attributes,
  type Context,
  type Span,
  SpanKind,
  SpanStatusCode,
} from '@opentelemetry/api';
import { Resource } from '@opentelemetry/resources';
import { ConsoleSpanExporter, SimpleSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
import {
  SemanticResourceAttributes,
  SemanticAttributes,
} from '@opentelemetry/semantic-conventions';

import { createCorrelationId, getCorrelationId, runWithRequestContext } from './logger.js';

export type TracingInitOptions = {
  service: string;
  environment?: string;
};

export type HttpTracingMiddleware = (
  req: { method?: string; url?: string; headers?: Record<string, unknown> },
  res: {
    statusCode?: number;
    setHeader?: (name: string, value: string) => void;
    on?: (event: string, cb: () => void) => void;
  },
  next: (err?: unknown) => void,
) => void;

const CORRELATION_BAGGAGE_KEY = 'correlation_id';

let tracingInitialized = false;
let shutdownTracing: (() => Promise<void>) | undefined;

function parseBooleanEnv(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on')
    return true;
  if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off')
    return false;
  return defaultValue;
}

export function isTracingEnabled(): boolean {
  const raw = process.env.TRACING_ENABLED ?? process.env.OTEL_TRACING_ENABLED;
  return parseBooleanEnv(raw, true);
}

function getEnvironment(explicit?: string): string {
  return explicit ?? process.env.APP_ENV ?? process.env.NODE_ENV ?? 'development';
}

function getOrCreateCorrelationId(reqHeaders?: Record<string, unknown>): string {
  const headerValue = reqHeaders?.['x-correlation-id'];
  if (typeof headerValue === 'string' && headerValue.length > 0) return headerValue;

  const fromContext = getCorrelationId();
  if (typeof fromContext === 'string' && fromContext.length > 0) return fromContext;

  return createCorrelationId();
}

function setCorrelationBaggage(base: Context, correlationId: string): Context {
  const baggage = propagation.createBaggage({
    [CORRELATION_BAGGAGE_KEY]: {
      value: correlationId,
    },
  });

  return propagation.setBaggage(base, baggage);
}

export function initTracing(options: TracingInitOptions): {
  enabled: boolean;
  shutdown: () => Promise<void>;
} {
  if (!isTracingEnabled()) {
    return { enabled: false, shutdown: async () => {} };
  }

  if (tracingInitialized) {
    return { enabled: true, shutdown: shutdownTracing ?? (async () => {}) };
  }

  if (!options.service) {
    throw new Error('initTracing: options.service is required');
  }

  const environment = getEnvironment(options.environment);
  const resource = new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: options.service,
    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: environment,
  });

  const provider = new NodeTracerProvider({ resource });
  provider.addSpanProcessor(new SimpleSpanProcessor(new ConsoleSpanExporter()));
  provider.register();

  tracingInitialized = true;
  shutdownTracing = async () => {
    await provider.shutdown();
  };

  return { enabled: true, shutdown: shutdownTracing };
}

export function getTracer(name: string): ReturnType<typeof trace.getTracer> {
  return trace.getTracer(name);
}

export async function withSpan<T>(
  tracerName: string,
  spanName: string,
  fn: (span: Span) => Promise<T> | T,
  options?: { attributes?: Attributes },
): Promise<T> {
  const tracer = getTracer(tracerName);

  if (!isTracingEnabled()) {
    const span = tracer.startSpan(spanName);
    try {
      return await fn(span);
    } finally {
      span.end();
    }
  }

  const spanOptions = options?.attributes ? { attributes: options.attributes } : undefined;

  const run = async (span: Span): Promise<T> => {
    try {
      const correlationId = getCorrelationId();
      if (correlationId) span.setAttribute('correlationId', correlationId);

      const result = await fn(span);
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (error) {
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw error;
    } finally {
      span.end();
    }
  };

  if (spanOptions) {
    return await tracer.startActiveSpan(spanName, spanOptions, run);
  }

  return await tracer.startActiveSpan(spanName, run);
}

export function createHttpTracingMiddleware(options: {
  tracerName: string;
}): HttpTracingMiddleware {
  const tracerName = options.tracerName;
  if (!tracerName) throw new Error('createHttpTracingMiddleware: options.tracerName is required');

  return (req, res, next) => {
    if (!isTracingEnabled()) {
      next();
      return;
    }

    const method = req.method ?? 'GET';
    const url = req.url ?? '/';
    const correlationId = getOrCreateCorrelationId(req.headers);

    // Keep logs + spans aligned via the request context.
    runWithRequestContext({ correlationId }, () => {
      res.setHeader?.('x-correlation-id', correlationId);

      const extracted = propagation.extract(
        context.active(),
        (req.headers ?? {}) as Record<string, unknown>,
      );
      const withCorrelation = setCorrelationBaggage(extracted, correlationId);

      context.with(withCorrelation, () => {
        const tracer = getTracer(tracerName);
        tracer.startActiveSpan(
          `HTTP ${method}`,
          {
            kind: SpanKind.SERVER,
            attributes: {
              [SemanticAttributes.HTTP_METHOD]: method,
              [SemanticAttributes.HTTP_TARGET]: url,
              correlationId,
            },
          },
          (span) => {
            const finish = () => {
              if (typeof res.statusCode === 'number') {
                span.setAttribute(SemanticAttributes.HTTP_STATUS_CODE, res.statusCode);
              }
              span.end();
            };

            res.on?.('finish', finish);
            res.on?.('close', finish);

            try {
              next();
            } catch (error) {
              span.setStatus({ code: SpanStatusCode.ERROR });
              span.end();
              throw error;
            }
          },
        );
      });
    });
  };
}
