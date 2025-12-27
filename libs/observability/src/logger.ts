/* libs/observability/src/logger.ts */

import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

export type RequestLogContext = {
  correlationId: string;
  tenantId?: string;
  outletId?: string;
};

export type LoggerContext = Record<string, unknown>;

export type LogRecord = {
  timestamp: string;
  level: LogLevel;
  service: string;
  environment: string;
  correlationId: string;
  message: string;
} & LoggerContext;

export type Logger = {
  error(message: string, context?: LoggerContext): void;
  warn(message: string, context?: LoggerContext): void;
  info(message: string, context?: LoggerContext): void;
  debug(message: string, context?: LoggerContext): void;

  child(context: LoggerContext): Logger;
};

export type LoggerOptions = {
  service: string;
  environment?: string;
  level?: LogLevel;
  baseContext?: LoggerContext;
};

const DEFAULT_SENSITIVE_KEYS = new Set(
  [
    'authorization',
    'cookie',
    'set-cookie',
    'password',
    'pass',
    'secret',
    'token',
    'access_token',
    'refresh_token',
    'api_key',
    'apikey',
    'session',
    'card',
    'cardnumber',
    'card_number',
    'pan',
    'cvv',
    'cvc',
  ].map((key) => key.toLowerCase()),
);

const requestContextStorage = new AsyncLocalStorage<RequestLogContext>();

export function createCorrelationId(): string {
  return randomUUID();
}

export function runWithRequestContext<T>(context: RequestLogContext, fn: () => T): T {
  return requestContextStorage.run(context, fn);
}

export function getRequestContext(): RequestLogContext | undefined {
  return requestContextStorage.getStore();
}

export function getCorrelationId(): string | undefined {
  return requestContextStorage.getStore()?.correlationId;
}

export function parseLogLevel(value: unknown, fallback: LogLevel = 'info'): LogLevel {
  if (typeof value !== 'string') return fallback;
  const normalized = value.toLowerCase();
  if (
    normalized === 'error' ||
    normalized === 'warn' ||
    normalized === 'info' ||
    normalized === 'debug'
  ) {
    return normalized;
  }
  return fallback;
}

function levelToNumber(level: LogLevel): number {
  switch (level) {
    case 'error':
      return 0;
    case 'warn':
      return 1;
    case 'info':
      return 2;
    case 'debug':
      return 3;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function toSafeJsonValue(value: unknown, depth: number, maxDepth: number): unknown {
  if (depth > maxDepth) return '[Truncated]';

  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }

  if (value instanceof Date) return value.toISOString();

  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
  }

  if (Array.isArray(value)) {
    return value.map((item) => toSafeJsonValue(item, depth + 1, maxDepth));
  }

  if (isPlainObject(value)) {
    const result: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value)) {
      const normalizedKey = key.toLowerCase();
      if (DEFAULT_SENSITIVE_KEYS.has(normalizedKey)) {
        result[key] = '[REDACTED]';
        continue;
      }
      result[key] = toSafeJsonValue(nested, depth + 1, maxDepth);
    }
    return result;
  }

  // Avoid dumping complex objects (streams, req/res, classes, etc.)
  return String(value);
}

function redactAndFlatten(context?: LoggerContext): LoggerContext {
  if (!context) return {};
  const safe = toSafeJsonValue(context, 0, 6);
  if (isPlainObject(safe)) return safe;
  return { context: safe };
}

function getEnvironment(explicit?: string): string {
  return explicit ?? process.env.APP_ENV ?? process.env.NODE_ENV ?? 'development';
}

function getEffectiveLevel(explicit?: LogLevel): LogLevel {
  return explicit ?? parseLogLevel(process.env.LOG_LEVEL, 'info');
}

function writeLine(level: LogLevel, record: LogRecord): void {
  const line = `${JSON.stringify(record)}\n`;
  if (level === 'error') {
    process.stderr.write(line);
  } else {
    process.stdout.write(line);
  }
}

export function createLogger(options: LoggerOptions): Logger {
  const environment = getEnvironment(options.environment);
  const minimumLevel = getEffectiveLevel(options.level);

  const service = options.service;
  if (!service) {
    throw new Error('createLogger: options.service is required');
  }

  const baseContext = options.baseContext ?? {};

  const log = (level: LogLevel, message: string, context?: LoggerContext): void => {
    if (levelToNumber(level) > levelToNumber(minimumLevel)) return;

    const requestContext = getRequestContext();
    const correlationId = requestContext?.correlationId ?? 'unknown';

    const record: LogRecord = {
      timestamp: new Date().toISOString(),
      level,
      service,
      environment,
      correlationId,
      message,
      ...(requestContext?.tenantId ? { tenantId: requestContext.tenantId } : {}),
      ...(requestContext?.outletId ? { outletId: requestContext.outletId } : {}),
      ...redactAndFlatten(baseContext),
      ...redactAndFlatten(context),
    };

    writeLine(level, record);
  };

  const api: Logger = {
    error: (message, context) => log('error', message, context),
    warn: (message, context) => log('warn', message, context),
    info: (message, context) => log('info', message, context),
    debug: (message, context) => log('debug', message, context),
    child: (context) => createLogger({ ...options, baseContext: { ...baseContext, ...context } }),
  };

  return api;
}
