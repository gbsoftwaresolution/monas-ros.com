/* services/reporting-service/src/config/env.ts */

type AppEnv = 'development' | 'test' | 'production';

function asAppEnv(value: string | undefined): AppEnv {
  if (value === 'production') return 'production';
  if (value === 'test') return 'test';
  return 'development';
}

function asPort(value: string | undefined): number {
  const n = Number(value ?? 3000);
  if (!Number.isInteger(n) || n <= 0 || n > 65535) throw new Error('PORT must be a valid TCP port');
  return n;
}

function asBodyLimit(value: string | undefined): string {
  const v = (value ?? '1mb').trim();
  if (!v) throw new Error('BODY_LIMIT must be a non-empty string');
  return v;
}

function asCorsOrigins(value: string | undefined): string[] {
  const v = (value ?? '').trim();
  if (!v) return [];
  return v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export type EnvConfig = {
  appEnv: AppEnv;
  isProd: boolean;
  serviceName: string;
  port: number;
  bodyLimit: string;
  corsOrigins: string[];
};

export function getEnvConfig(): EnvConfig {
  const appEnv = asAppEnv(process.env.APP_ENV ?? process.env.NODE_ENV);

  return {
    appEnv,
    isProd: appEnv === 'production',
    serviceName: process.env.SERVICE_NAME ?? 'reporting-service',
    port: asPort(process.env.PORT),
    bodyLimit: asBodyLimit(process.env.BODY_LIMIT),
    corsOrigins: asCorsOrigins(process.env.CORS_ORIGINS),
  };
}
