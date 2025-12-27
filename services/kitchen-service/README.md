# kitchen-service

Kitchen (KDS) service for Monas ROS.

## Endpoints

- `GET /healthz` — liveness
- `GET /readyz` — readiness (DB optional)
- `GET /metrics` — Prometheus metrics
- `GET /docs` — Swagger UI

Kitchen tickets (C4-03):

- `POST /tickets/from-order` — create ticket from order (internal)
- `GET /tickets` — list active tickets (polling)
- `GET /tickets/:id` — get ticket details
- `POST /tickets/:id/start` — `NEW` → `IN_PROGRESS`
- `POST /tickets/:id/ready` — `IN_PROGRESS` → `READY`
- `POST /tickets/:id/complete` — `READY` → `COMPLETED`
- `POST /tickets/:id/cancel` — `NEW|IN_PROGRESS|READY` → `CANCELED`
- `POST /tickets/:id/items/:itemId/start` — `QUEUED` → `COOKING`
- `POST /tickets/:id/items/:itemId/ready` — `COOKING` → `READY`
- `POST /tickets/:id/items/:itemId/serve` — `READY` → `SERVED`

## RBAC

- Read endpoints require `kitchen:view`
- Mutations require `kitchen:update`

For `POST /tickets/from-order`, you can authenticate either with a bearer JWT (with `kitchen:update`) or with an internal token header.

## Env vars

- `APP_ENV` or `NODE_ENV` (default: `development`)
- `SERVICE_NAME` (default: `kitchen-service`)
- `PORT` (default: `3000`)
- `BODY_LIMIT` (default: `1mb`)
- `CORS_ORIGINS` (comma-separated; empty: allow all in dev, deny in prod)
- `DATABASE_URL` (required only to run `prisma generate`)
- `JWT_SECRET` or `JWT_PUBLIC_KEY` (required once protected routes are added)
- `KITCHEN_INTERNAL_TOKEN` (required to use `x-internal-token` auth for internal endpoints)

## Verify

- `pnpm -C services/kitchen-service lint`
- `pnpm -C services/kitchen-service typecheck`
- `pnpm -C services/kitchen-service test`

Workspace gates:

- `pnpm -w lint`
- `pnpm -w test`
- `pnpm -w build`
