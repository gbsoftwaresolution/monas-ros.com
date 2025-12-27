# services/pricing-service

Pricing service scaffold for Monas ROS.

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

## Verify

- `pnpm --filter @monas-ros/pricing-service lint`
- `pnpm --filter @monas-ros/pricing-service typecheck`
- `pnpm --filter @monas-ros/pricing-service test`

## Database migrations

- Ensure `DATABASE_URL` is set for the service.
- Apply migrations:
  - `pnpm --filter @monas-ros/pricing-service db:migrate:dev`

## Pricing APIs

- CRUD (C2-03): `/price-books`, `/price-book-items`
- Runtime price lookup (C2-04): `POST /prices/resolve`, `POST /prices/resolve/batch`
