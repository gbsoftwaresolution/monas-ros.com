/* services/invoicing-tax-service/test/setup.cjs */

process.env.SERVICE_NAME = process.env.SERVICE_NAME ?? 'invoicing-tax-service';
process.env.APP_ENV = process.env.APP_ENV ?? 'test';
process.env.LOG_LEVEL = process.env.LOG_LEVEL ?? 'error';
process.env.METRICS_ENABLED = process.env.METRICS_ENABLED ?? 'false';
process.env.TRACING_ENABLED = process.env.TRACING_ENABLED ?? 'false';
process.env.HEALTH_ENABLED = process.env.HEALTH_ENABLED ?? 'true';
process.env.READINESS_ENABLED = process.env.READINESS_ENABLED ?? 'true';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret';

// Keep DB optional in tests unless explicitly requested.
// Some tooling commands (e.g., prisma generate) may set DATABASE_URL in the shell,
// which would otherwise cause the app to attempt a real DB connection during e2e tests.
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
} else {
  delete process.env.DATABASE_URL;
}
