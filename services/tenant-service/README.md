/* services/tenant-service/README.md */

# tenant-service

Tenancy service for Monas Restaurant OS (MVP).

## What this includes

- Structured logging, tracing, metrics via `@monas-ros/observability`
- Standard error model via a global exception filter
- Correlation ID middleware
- Health endpoints: `GET /healthz`, `GET /readyz`
- Metrics endpoint: `GET /metrics`
- Swagger UI: `/docs`
- JWT verification (expects IAM-issued JWT)
- Prisma tenancy model (Tenant/Brand/Outlet/LegalEntity)

## Env vars

- `SERVICE_NAME` (default: `tenant-service`)
- `PORT` (default: 3000)
- `DATABASE_URL` (required to run migrations / connect to DB)
- `JWT_SECRET` or `JWT_PUBLIC_KEY` (required for protected routes)

## APIs

All endpoints are authenticated and RBAC-protected.

- `POST /tenants`
- `GET /tenants` (paginated)
- `GET /tenants/:id`
- `POST /brands`
- `GET /brands` (paginated)
- `POST /outlets`
- `GET /outlets` (paginated)
- `GET /outlets/:id`
- `PATCH /outlets/:id/settings`

## Verify

- `pnpm -w lint`
- `pnpm -w test`
- `pnpm -w build`
