# payment-service

Payment service scaffold for Monas ROS.

This service is **data-layer only** in C5-02:

- Prisma models + migrations for `PaymentIntent`, `PaymentCharge`, `PaymentRefund`
- Refund APIs are available in C5-04 (create + list refunds)

## Endpoints

- `GET /healthz` — liveness
- `GET /readyz` — readiness (DB optional)
- `GET /metrics` — Prometheus metrics
- `GET /docs` — Swagger UI

Refund APIs (auth required):

- `POST /refunds` — create full/partial refund (requires `Idempotency-Key`)
- `GET /refunds` — list refunds (filters: `paymentChargeId`, `paymentIntentId`, `orderId`)
- `GET /refunds/:id` — get refund by id

## Security & Compliance

- PCI mindset from day one: do not store PAN and do not handle CVV
- Secrets loaded via env only
- JWT verification skeleton present (no login)

## Env vars

- `APP_ENV` or `NODE_ENV` (default: `development`)
- `SERVICE_NAME` (default: `payment-service`)
- `PORT` (default: `3000`)
- `BODY_LIMIT` (default: `1mb`)
- `CORS_ORIGINS` (comma-separated; empty: allow all in dev, deny in prod)
- `DATABASE_URL` (required to run `prisma generate` and apply migrations)
- `JWT_SECRET` or `JWT_PUBLIC_KEY` (required once protected routes are added)

## DB (Prisma)

Start local Postgres:

- `docker compose -f infra/docker-compose.yml up -d postgres`

Apply migrations:

- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/monas_ros?schema=public pnpm -C services/payment-service db:migrate:dev`

## Verify

- `pnpm -C services/payment-service lint`
- `pnpm -C services/payment-service typecheck`
- `pnpm -C services/payment-service test`

Workspace gates:

- `pnpm -w lint`
- `pnpm -w test`
- `pnpm -w build`
