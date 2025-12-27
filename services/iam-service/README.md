# services/iam-service

IAM (RBAC + Auth) service.

## What this includes

- Structured logging, tracing, metrics via `@monas-ros/observability`
- Standard error model via a global exception filter
- Correlation ID middleware
- Health endpoints: `GET /healthz`, `GET /readyz`
- Metrics endpoint: `GET /metrics`
- Swagger UI: `/docs`
- Auth: `POST /auth/login` + JWT verification on protected routes
- Prisma schema owned by IAM
- Jest unit/e2e baseline

## APIs

- Auth
  - `POST /auth/login` (public)
- Users (requires `user:manage`)
  - `POST /users`
  - `GET /users` (paginated)
  - `PATCH /users/:id`
  - `POST /users/:id/disable`
  - `POST /users/:id/roles`
- Roles & permissions (requires `role:manage`)
  - `GET /roles`
  - `POST /roles`
  - `GET /permissions`
  - `POST /roles/:id/permissions`

## Env vars

- `SERVICE_NAME` (default: `iam-service`)
- `PORT` (default: 3000)
- `DATABASE_URL` (required)
- `JWT_SECRET` or `JWT_PUBLIC_KEY` (required for protected routes)
- `JWT_PRIVATE_KEY` (optional; enables RS256 signing for login)
- `JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS` (default: 3600)
- `BCRYPT_ROUNDS` (default: 12; allowed: 8..15)
- `LOGIN_RATE_LIMIT_WINDOW_SECONDS` (default: 60)
- `LOGIN_RATE_LIMIT_MAX_ATTEMPTS` (default: 10)

## Database

- Migrations: `pnpm db:migrate:dev` (requires `DATABASE_URL`)
- Seed baseline roles/permissions: `pnpm db:seed`

## Verify

- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`
- `pnpm -w build`

## Copying for a new service

This service is created by cloning `services/_template` and renaming identifiers.
