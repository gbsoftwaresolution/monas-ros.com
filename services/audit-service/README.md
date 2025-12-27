# services/audit-service

Immutable, append-only audit log service (scaffold).

## What this includes

- Structured logging, tracing, metrics via `@monas-ros/observability`
- Standard error model via a global exception filter
- Correlation ID middleware
- Health endpoints: `GET /healthz`, `GET /readyz`
- Metrics endpoint: `GET /metrics`
- Swagger UI: `/docs`
- JWT verification skeleton (no login)
- Prisma baseline (no domain models)
- Jest unit/e2e baseline

## Env vars

- `APP_ENV` or `NODE_ENV` (default: development)
- `SERVICE_NAME` (recommended)
- `PORT` (default: 3000)
- `BODY_LIMIT` (default: 1mb)
- `CORS_ORIGINS` (comma-separated; if empty: allow all in dev, deny in prod)
- `DATABASE_URL` (optional in template; required once a service owns a DB schema)
- `JWT_SECRET` or `JWT_PUBLIC_KEY` (required for protected routes)

## Verify

- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`
- `pnpm -w build`

## Notes

- This is B3-01 scaffold only: no audit models/APIs yet.
- Inherits observability, auth skeleton, DB baseline, and test harness from the template.
