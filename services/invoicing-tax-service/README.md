# invoicing-tax-service

Invoicing & Tax service scaffold for Monas ROS (D1-01).

This service provides invoicing persistence (D1-02), a deterministic tax engine (D1-03), and issuance/query APIs (D1-04).

- Prisma models + migrations for invoices, invoice lines, tax lines, and numbering series
- Deterministic VAT/GST tax calculation engine (D1-03)
- Compliance-safe invoice issuance APIs (D1-04)
- No e-invoicing integrations (ZATCA, etc.)

## Endpoints

- `GET /healthz` — liveness
- `GET /readyz` — readiness (DB optional)
- `GET /metrics` — Prometheus metrics
- `GET /docs` — Swagger UI

Invoice APIs:

- `POST /invoices/issue`
- `POST /invoices/:id/void`
- `GET /invoices/:id`
- `GET /invoices?from=...&to=...`

## Env vars

- `APP_ENV` or `NODE_ENV` (default: `development`)
- `SERVICE_NAME` (default: `invoicing-tax-service`)
- `PORT` (default: `3000`)
- `BODY_LIMIT` (default: `1mb`)
- `CORS_ORIGINS` (comma-separated; empty: allow all in dev, deny in prod)
- `DATABASE_URL` (not required for tests; required once this service owns a DB schema)
- `JWT_SECRET` or `JWT_PUBLIC_KEY` (required once protected routes are added)

Additional D1-04 env vars:

- `ORDER_SERVICE_URL` (required for `POST /invoices/issue`)
- `AUDIT_SERVICE_URL` + `AUDIT_INTERNAL_TOKEN` (optional; if not set, audit emit is logged best-effort)
- `INVOICE_PREFIX` (default: `INV-`)
- `DEFAULT_COUNTRY` (default: `SA`)
- `DEFAULT_CURRENCY` (default: `SAR`)
- `ALLOW_INVOICE_VOID` (default: `true`)

Tax defaults (MVP):

- `TAX_REGIME` = `VAT` | `GST` (default: `VAT`)
- `VAT_RATE_PERCENT` (default: `5.00`)
- `VAT_PRICE_INCLUDES_TAX` (default: `false`)
- `GST_RATE_PERCENT` (default: `18.00`)
- `GST_PLACE_OF_SUPPLY` = `INTRA` | `INTER` (default: `INTRA`)

## Verify

Service-level:

- `pnpm -C services/invoicing-tax-service lint`
- `pnpm -C services/invoicing-tax-service typecheck`
- `pnpm -C services/invoicing-tax-service test`

Workspace gates:

- `pnpm -w lint`
- `pnpm -w build`
- `pnpm -w test`

## Tax engine (D1-03)

The tax engine lives under `src/tax/` and is designed to be pure and deterministic.

Rounding strategy (deterministic):

- Parse money strings into integer minor units (no floating point)
- Compute each line net/tax/gross in minor units
- Round at the line level using half-up rounding
- Header totals are the sum of rounded line totals

VAT support:

- Exclusive VAT: tax = net × rate
- Inclusive VAT: net = gross ÷ (1 + rate), tax = gross − net

GST support:

- Intra-state: split into CGST + SGST
- Inter-state: IGST only

Exempt / zero-rated:

- Tax is forced to zero when `isExempt` or `isZeroRated` is true.

## DB (Prisma)

Start local Postgres:

- `docker compose -f infra/docker-compose.yml up -d postgres`

Apply migrations:

- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/monas_ros?schema=public pnpm -C services/invoicing-tax-service db:migrate:dev`
