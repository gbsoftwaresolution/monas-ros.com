# services/order-service

Order service for Monas ROS.

## What this includes

- Structured logging, tracing, metrics via `@monas-ros/observability`
- Standard error model via a global exception filter
- Correlation ID middleware
- Health endpoints: `GET /healthz`, `GET /readyz`
- Metrics endpoint: `GET /metrics`
- Swagger UI: `/docs`
- JWT verification skeleton (no login)
- Prisma order domain models (C3-02)
- Jest unit/e2e baseline

## Draft cart APIs (C3-03)

RBAC-protected endpoints to create and mutate orders in **DRAFT** state:

- `POST /orders`
- `GET /orders/:id`
- `PATCH /orders/:id`
- `POST /orders/:id/lines`
- `PATCH /orders/:id/lines/:lineId`
- `DELETE /orders/:id/lines/:lineId`
- `POST /orders/:id/lines/:lineId/modifiers`
- `PATCH /orders/:id/lines/:lineId/modifiers/:modifierId`
- `DELETE /orders/:id/lines/:lineId/modifiers/:modifierId`
- `POST /orders/:id/discounts`
- `DELETE /orders/:id/discounts/:discountId`

## Placement & transitions (C3-04)

State transitions (idempotency is required via `Idempotency-Key` header):

- `POST /orders/:id/place` (DRAFT -> PLACED)
- `POST /orders/:id/pay` (PLACED -> PAID; reference-only)
- `POST /orders/:id/cancel` (DRAFT/PLACED -> CANCELED)

RBAC permission keys used:

- `order:create`, `order:edit`
- `order:place`, `order:pay`, `order:cancel`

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

## Copying for a new service

This service is a scaffold only (C3-01). Do not add order business logic until C3-02+.
