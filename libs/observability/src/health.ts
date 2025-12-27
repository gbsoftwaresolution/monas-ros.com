/* libs/observability/src/health.ts */

export type HealthStatus = 'ok' | 'error';

export type HealthResponse = {
  status: HealthStatus;
  service?: string;
  checks?: Record<string, HealthStatus>;
};

export type HealthHandler = (
  req: unknown,
  res: {
    statusCode?: number;
    setHeader?: (name: string, value: string) => void;
    end?: (body?: string) => void;
  },
) => Promise<void> | void;

export type ReadinessCheck = {
  name: string;
  check: () => boolean | Promise<boolean>;
};

export type ReadinessOptions = {
  service?: string;
  checks?: ReadinessCheck[];
  timeoutMs?: number;
  enabled?: boolean;
};

function parseBooleanEnv(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on')
    return true;
  if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off')
    return false;
  return defaultValue;
}

export function isHealthEnabled(): boolean {
  return parseBooleanEnv(process.env.HEALTH_ENABLED, true);
}

export function isReadinessEnabled(): boolean {
  return parseBooleanEnv(process.env.READINESS_ENABLED, true);
}

function json(
  res: { setHeader?: (name: string, value: string) => void; end?: (body?: string) => void },
  body: unknown,
): void {
  res.setHeader?.('content-type', 'application/json; charset=utf-8');
  res.end?.(JSON.stringify(body));
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return promise;

  return new Promise<T>((resolve, reject) => {
    const handle = setTimeout(() => reject(new Error('timeout')), timeoutMs);
    promise
      .then((value) => {
        clearTimeout(handle);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(handle);
        reject(error);
      });
  });
}

export function createHealthHandler(options?: {
  enabled?: boolean;
  service?: string;
}): HealthHandler {
  const enabled = options?.enabled ?? isHealthEnabled();
  const service = options?.service;

  return (_req, res) => {
    if (!enabled) {
      res.statusCode = 404;
      json(res, { status: 'error', ...(service ? { service } : {}) } satisfies HealthResponse);
      return;
    }

    res.statusCode = 200;
    json(res, { status: 'ok', ...(service ? { service } : {}) } satisfies HealthResponse);
  };
}

export function createReadinessHandler(options?: ReadinessOptions): HealthHandler {
  const enabled = options?.enabled ?? isReadinessEnabled();
  const service = options?.service;
  const checks = options?.checks ?? [];
  const timeoutMs = options?.timeoutMs ?? 2000;

  return async (_req, res) => {
    if (!enabled) {
      res.statusCode = 404;
      json(res, { status: 'error', ...(service ? { service } : {}) } satisfies HealthResponse);
      return;
    }

    if (checks.length === 0) {
      res.statusCode = 200;
      json(res, { status: 'ok', ...(service ? { service } : {}) } satisfies HealthResponse);
      return;
    }

    const results: Record<string, HealthStatus> = {};
    for (const check of checks) {
      try {
        const ok = await withTimeout(Promise.resolve(check.check()), timeoutMs);
        results[check.name] = ok ? 'ok' : 'error';
      } catch {
        // Never leak error details / stack traces.
        results[check.name] = 'error';
      }
    }

    const allOk = Object.values(results).every((value) => value === 'ok');
    res.statusCode = allOk ? 200 : 503;
    json(res, {
      status: allOk ? 'ok' : 'error',
      ...(service ? { service } : {}),
      checks: results,
    } satisfies HealthResponse);
  };
}
