<!-- copilot-docs/micro-thread-index-mvp.md -->
# MVP Micro-thread Index (100% Coverage Checklist)

**Purpose:** This is the **complete** list of micro-threads required to ship the **MVP** per `copilot-docs/mvp-scope-locked.md`.  
**Rule:** Do not start a micro-thread unless it exists in this index or is added via an approved Change Request.

**Status keys**
- ⬜ Not started
- 🟦 In progress
- ✅ Done
- ⛔ Blocked

---

## Epic A — Repo Foundation (Week 1)

### Thread A1 — Monorepo + toolchain
- ✅ **A1-01** pnpm workspace + root package.json scripts (lint/test/build/typecheck/format)
- ✅ **A1-02** root TypeScript config (strict) + tsconfig references strategy
- ✅ **A1-03** ESLint baseline (TS + Angular) + Prettier + EditorConfig
- ✅ **A1-04** Workspace build/test orchestration (pnpm filters) + caching notes
- ✅ **A1-05** Folder skeletons: `apps/*`, `services/*`, `libs/*`, `infra/*`, `copilot-docs/*`
- ✅ **A1-06** Shared libs skeleton: `libs/contracts` + `libs/observability` + `libs/i18n` + `libs/ui`
- ✅ **A1-07** Conventional commits config + PR title rules (config only)
- ✅ **A1-08** Git hooks (lint-staged) + commit message hook
- ✅ **A1-09** Docker compose for dev (Postgres + optional broker placeholder)
- ✅ **A1-10** Base README at repo root (how to run, pnpm commands)

### Thread A2 — CI/CD baseline
- ✅ **A2-01** CI pipeline: lint + typecheck + unit tests + build (GitHub Actions)
- ✅ **A2-02** CI caching (pnpm store) + artifact strategy
- ✅ **A2-03** Dependency scanning + secret scanning baseline (GitHub native or simple)
- ✅ **A2-04** Container build pipeline stub (service template only)

### Thread A3 — Observability baseline (shared)
- ✅ **A3-01** `libs/observability`: logger interface + correlation id utilities
- ✅ **A3-02** `libs/observability`: HTTP request logging middleware for NestJS
- ✅ **A3-03** `libs/observability`: metrics wrapper (request count/duration/errors)
- ✅ **A3-04** `libs/observability`: tracing wrapper (OpenTelemetry hooks placeholder)
- ✅ **A3-05** Standard health checks `/healthz` and `/readyz` for service template

---

## Epic B — MVP Kernel (Weeks 1–2)

### Thread B0 — Service template (NestJS baseline)
- ✅ **B0-01** NestJS service template scaffold (config/env validation, swagger, healthz)
- ✅ **B0-02** DB layer decision + baseline (Prisma recommended) + migrations workflow
- ✅ **B0-03** Standard error model + exception filter
- ✅ **B0-04** Auth module skeleton (JWT verify, request context)
- ✅ **B0-05** Test harness: unit tests + minimal integration test pattern

### Thread B1 — IAM service (RBAC + JWT)
- ✅ **B1-01** `iam-service` scaffold using service template
- ✅ **B1-02** IAM data model: User/Role/Permission/UserRole/RolePermission (+ migrations)
- ✅ **B1-03** Auth endpoints: login (MVP password), token issuance (JWT)
- ✅ **B1-04** Password hashing + secure storage + rate limits on login
- ✅ **B1-05** Permission guard: `@RequirePermissions()` decorator + enforcement
- ✅ **B1-06** Scope enforcement: tenant/outlet scoping in guard
- ✅ **B1-07** Seed default roles + baseline permissions (from `mvp-role-permissions.md`)
- ✅ **B1-08** Users API: create/list/update/disable (RBAC protected)
- ✅ **B1-09** Roles API: create/list/assign permissions (RBAC protected)
- ✅ **B1-10** UserRole API: assign role with scope (tenant/outlet)
- ✅ **B1-11** Audit emit integration for IAM changes (hooks/events)
- ✅ **B1-12** OpenAPI docs + tests (unit + integration)

### Thread B2 — Tenancy service
- ✅ **B2-01** `tenant-service` scaffold using service template
- ✅ **B2-02** Data model: Tenant/Brand/Outlet/LegalEntity (+ migrations)
- ✅ **B2-03** APIs: create tenant/brand/outlet (RBAC protected)
- ✅ **B2-04** Outlet settings API (timezone/currency/country/taxRegime)
- ✅ **B2-05** Validate tenant scoping from JWT on all requests
- ✅ **B2-06** OpenAPI docs + tests

### Thread B3 — Audit service (immutable)
- ✅ **B3-01** `audit-service` scaffold using service template
- ✅ **B3-02** Data model: AuditEvent (+ migrations)
- ✅ **B3-03** Tamper-evident hash chain per tenant (write path)
- ✅ **B3-04** API: POST /audit-events (internal, RBAC restricted)
- ✅ **B3-05** API: GET /audit-events with filters (auditor/owner only)
- ✅ **B3-06** OpenAPI docs + tests

### Thread B4 — Contracts discipline (shared)
- ✅ **B4-01** `libs/contracts` setup: OpenAPI file layout + generator scripts
- ✅ **B4-02** Standard error schema + pagination schema (shared)
- ✅ **B4-03** Contract validation script in CI (OpenAPI lint/validate)
- ✅ **B4-04** AsyncAPI skeleton (events catalog) — placeholder for MVP
- ✅ **B4-05** Versioning rules doc (`copilot-docs/contracts-rules.md`)

### Thread B5 — Event/outbox pattern (template-only for MVP)
- ✅ **B5-01** Outbox table schema + migration pattern (shared reference)
- ✅ **B5-02** Publisher worker template (retries/backoff)
- ✅ **B5-03** Consumer idempotency pattern template (dedupe table)
- ✅ **B5-04** Docs: how to add an event to a service (copy/paste recipe)

---

## Epic C — Restaurant Core Services (Weeks 3–6)

### Thread C1 — Catalog service
- ✅ **C1-01** `catalog-service` scaffold using service template
- ✅ **C1-02** Data model: Items, ModifierGroups, Modifiers (+ translations) (+ migrations)
- ✅ **C1-03** Combos data model (+ migrations)
- ✅ **C1-04** Menu tree data model + MenuVersion (+ migrations)
- ✅ **C1-05** CRUD APIs for items/modifiers/combos/menus (RBAC protected)
- ✅ **C1-06** Publish API: POST /menus/:id/publish (creates MenuVersion)
- ✅ **C1-07** Validation rules (modifier constraints, combo validity)
- ✅ **C1-08** OpenAPI docs + tests

### Thread C2 — Pricing service
- ✅ **C2-01** `pricing-service` scaffold using service template
- ✅ **C2-02** Data model: PriceBook, PriceBookItem (+ migrations)
- ✅ **C2-03** CRUD APIs for price books (RBAC protected)
- ✅ **C2-04** Query API: GET /price?outletId&channel&itemId
- ✅ **C2-05** OpenAPI docs + tests

### Thread C3 — Order service
- ✅ **C3-01** `order-service` scaffold using service template
- ✅ **C3-02** Data model: Order, OrderLine, LineModifiers, Discounts (+ migrations)
- ✅ **C3-03** Order create + add/remove line endpoints (DRAFT state)
- ✅ **C3-04** Place order endpoint (DRAFT→PLACED)
- ✅ **C3-05** Apply discount endpoint (manager approval; audit)
- ✅ **C3-06** Cancel endpoint (pre-payment only; audit)
- ✅ **C3-07** Mark paid endpoint (to be driven by payment-service)
- ✅ **C3-08** Send to kitchen endpoint (PAID→SENT_TO_KITCHEN)
- ✅ **C3-09** Complete endpoint (SENT_TO_KITCHEN→COMPLETED)
- ✅ **C3-10** Refund endpoint (manager approval; audit)
- ✅ **C3-11** Idempotency keys on write endpoints + tests
- ✅ **C3-12** OpenAPI docs + tests

### Thread C4 — Kitchen service
- ✅ **C4-01** `kitchen-service` scaffold using service template
- ✅ **C4-02** Data model: Station, Ticket, TicketLine (+ migrations)
- ✅ **C4-03** Ticket creation API from order send (simple integration via HTTP for MVP)
- ✅ **C4-04** Ticket list endpoint (filter by station/state)
- ✅ **C4-05** Ticket actions: start/bump/recall (RBAC protected)
- ✅ **C4-06** Timers/SLA fields on ticket (baseline)
- ✅ **C4-07** OpenAPI docs + tests

---

## Epic D — Money & Close (Weeks 5–7)

### Thread D1 — Payment service
- ✅ **D1-01** `payment-service` scaffold using service template
- ✅ **D1-02** Data model: PaymentIntent (+ migrations)
- ✅ **D1-03** Create payment intent endpoint (RBAC protected)
- ✅ **D1-04** Capture endpoint (cash + mock card provider)
- ✅ **D1-05** Refund endpoint (manager approval; audit)
- ✅ **D1-06** Integration: notify order-service (HTTP for MVP) to mark paid/refunded
- ✅ **D1-07** OpenAPI docs + tests

### Thread D2 — Invoicing/Tax service
- ✅ **D2-01** `invoicing-tax-service` scaffold using service template
- ✅ **D2-02** Data model: Invoice, InvoiceLine, TaxBreakdown (+ migrations)
- ✅ **D2-03** Sequential invoice numbering per outlet/legal entity
- ⬜ **D2-04** Baseline tax engine: VAT OR GST (config by outlet.taxRegime)
- ⬜ **D2-05** Issue invoice endpoint (RBAC protected)
- ⬜ **D2-06** Credit note model + issuance endpoint (manager approval; audit)
- ⬜ **D2-07** Daily Z report endpoint (basic)
- ⬜ **D2-08** Print payload format (Arabic+English)
- ⬜ **D2-09** OpenAPI docs + tests

### Thread D3 — Cash control (shift)
- ⬜ **D3-01** Decide service location (order-service or new cash-service) — MVP: keep in order-service
- ⬜ **D3-02** Data model: Shift, CashMovement (+ migrations)
- ⬜ **D3-03** Open shift endpoint (RBAC protected; audit)
- ⬜ **D3-04** Close shift endpoint with cash count + variance (RBAC; audit)
- ⬜ **D3-05** Shift report endpoint (sales summary + variance)
- ⬜ **D3-06** Tests

---

## Epic E — Apps (Weeks 3–8)

### Thread E0 — Shared UI baseline (libs/ui + libs/i18n)
- ⬜ **E0-01** `libs/i18n`: Arabic+English locale scaffolding + RTL handling helpers
- ⬜ **E0-02** `libs/ui`: Bootstrap theme tokens + layout components
- ⬜ **E0-03** Shared HTTP client wrapper + auth token storage utilities

### Thread E1 — POS app
- ⬜ **E1-01** POS app scaffold (Angular 20.2.0 + Bootstrap + i18n + RTL)
- ⬜ **E1-02** Login screen + token storage + route guard
- ⬜ **E1-03** Menu browsing + cart (items/modifiers)
- ⬜ **E1-04** Create/Place order flow (connect to order-service)
- ⬜ **E1-05** Payment flow (cash/card) (connect to payment-service)
- ⬜ **E1-06** Send to kitchen + order status UI
- ⬜ **E1-07** Manager override modal (discount/refund/void via manager credentials)
- ⬜ **E1-08** Receipt/Invoice view (connect to invoicing-tax-service)
- ⬜ **E1-09** Basic reports view (shift summary)
- ⬜ **E1-10** Unit tests for key components/services

### Thread E2 — KDS app
- ⬜ **E2-01** KDS app scaffold (Angular 20.2.0 + Bootstrap + i18n + RTL)
- ⬜ **E2-02** Station selector + persistence
- ⬜ **E2-03** Ticket board (NEW/IN_PROGRESS/BUMPED/RECALLED)
- ⬜ **E2-04** Ticket actions (start/bump/recall)
- ⬜ **E2-05** Timers display + polling interval controls
- ⬜ **E2-06** Unit tests

### Thread E3 — Admin app
- ⬜ **E3-01** Admin app scaffold (Angular 20.2.0 + Bootstrap + i18n + RTL)
- ⬜ **E3-02** Tenant/Outlet setup UI (minimal)
- ⬜ **E3-03** Catalog management UI (items/modifiers/menus)
- ⬜ **E3-04** Pricing management UI (price books)
- ⬜ **E3-05** Reports UI (daily sales/tax/cash variance) + CSV export
- ⬜ **E3-06** Unit tests

---

## Epic Z — MVP Hardening (Weeks 7–10)

### Thread Z1 — Security pass
- ⬜ **Z1-01** Add request validation everywhere (DTO validation)
- ⬜ **Z1-02** Add rate limiting to auth + write endpoints
- ⬜ **Z1-03** Add request size limits + safe error responses
- ⬜ **Z1-04** Audit completeness review (discount/refund/void/cash/user/role/invoice)
- ⬜ **Z1-05** Secrets/logging review

### Thread Z2 — Performance pass
- ⬜ **Z2-01** Define p95 targets for key endpoints (document)
- ⬜ **Z2-02** Add indexes to hot tables (orders, tickets, invoices)
- ⬜ **Z2-03** Basic load test script (k6/artillery) for order placement

### Thread Z3 — Operational readiness
- ⬜ **Z3-01** Runbooks (start/stop/backup/restore/rollback)
- ⬜ **Z3-02** Environment config docs + secrets checklist
- ⬜ **Z3-03** MVP Go/No-Go checklist run + evidence captured

---

## Appendix — Rules
- No micro-thread can add non-MVP scope features.
- Changes to this index require an approved Change Request.
- Every micro-thread must meet `definition-of-done.md`.

**Last updated:** 2025-12-25
