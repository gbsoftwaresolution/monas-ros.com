# services/reporting-service

Reporting & Analytics service scaffold for Monas ROS.

## What this includes

- Structured logging, tracing, metrics via `@monas-ros/observability`
- Standard error model via a global exception filter
- Correlation ID middleware
- Health endpoints: `GET /healthz`, `GET /readyz`
- Metrics endpoint: `GET /metrics`
- Swagger UI: `/docs`
- JWT verification skeleton (no login)
- Prisma baseline + reporting domain models (D2-02)
- Jest unit/e2e baseline

## Env vars

- `APP_ENV` or `NODE_ENV` (default: development)
- `SERVICE_NAME` (recommended)
- `PORT` (default: 3000)
- `BODY_LIMIT` (default: 1mb)
- `CORS_ORIGINS` (comma-separated; if empty: allow all in dev, deny in prod)
- `DATABASE_URL` (optional in template; required once a service owns a DB schema)
- `JWT_SECRET` or `JWT_PUBLIC_KEY` (required for protected routes)

Aggregation jobs (optional):
- `AGGREGATION_ENABLED` (default: false)
- `AGGREGATION_TENANT_ID` (required if enabled)
- `AGGREGATION_OUTLET_IDS` (comma-separated; required if enabled)
- `AGGREGATION_BACKFILL_DAYS` (default: 0)

## Verify

- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`
- `pnpm -w build`

## Reporting data model (D2-02)

This service owns an analytics-facing, read-optimized schema intended for daily dashboard queries.

Entities:
- `DailySalesSummary`
- `ItemSalesSummary`
- `TaxSummary`
- `PaymentSummary`
- `KitchenKpiSummary`

Dimensions (MVP): `tenantId`, `outletId`, `businessDate`, `channel`.

## Aggregation jobs (D2-03)

This service includes an idempotent daily aggregation job that can be re-run safely.

Manual trigger (admin-only):
- `POST /jobs/aggregate?date=YYYY-MM-DD`
- Requires JWT permission: `reporting:admin`
- Requires `tenantId` and `outletIds` present in the JWT payload (copied into request context by the auth guard)

Job metrics are exported via `GET /metrics`:
- `job_duration_seconds`
- `job_success_total`
- `job_failure_total`

## Prisma

- Generate client: `pnpm -C services/reporting-service exec prisma generate`
- Create/apply migrations (dev DB required): `pnpm -C services/reporting-service db:migrate:dev`

## Copying for a new service

This service was created by cloning the canonical service template and renaming identifiers.
