<!-- copilot-docs/micro-threads/B0-01-nestjs-service-template.md -->
# Micro-thread B0-01 — NestJS Service Template Scaffold

**Epic:** B — MVP Kernel  
**Thread:** B0 — Service Template (Baseline)

---

## Goal (1 sentence)
Create a **production-grade NestJS service template** that all backend services will copy, enforcing configuration, security, observability, and testing standards from day one.

---

## Scope — IN
- NestJS service skeleton under `/services/_template`
- Environment configuration & validation
- HTTP server bootstrap with:
  - structured logging (A3-01)
  - tracing hooks (A3-02)
  - metrics hooks (A3-03)
- Global exception filter (safe error responses)
- Request correlationId middleware
- Health endpoints:
  - `GET /healthz`
  - `GET /readyz`
- Swagger (OpenAPI) setup
- Jest test harness (unit + minimal e2e example)
- Strict TypeScript config extending root base

## Scope — OUT
- No business/domain logic
- No database integration (comes in B0-02)
- No auth/RBAC logic (comes in B1)
- No message brokers or event buses
- No deployment configs (Docker/K8s)

---

## Affected service/app
- `/services/_template` (new)
- Shared usage notes for future services

---

## Data model changes
- None

---

## APIs / Events
- HTTP:
  - `GET /healthz`
  - `GET /readyz`
- Swagger UI (e.g., `/docs`)

---

## Security & RBAC
- Safe error responses (no stack traces in prod)
- Request size limits (basic)
- CORS enabled with safe defaults
- No authentication yet (explicitly deferred)

---

## Audit requirements
- No audit events in this thread

---

## Observability
- Logging via `libs/observability` logger
- Tracing hooks enabled
- Metrics exposed via `/metrics` when enabled

---

## Acceptance criteria (checkbox)
- [ ] Service boots successfully with `pnpm -w build`
- [ ] `/healthz` returns 200
- [ ] `/readyz` returns 200
- [ ] `/metrics` returns metrics when enabled
- [ ] Swagger UI loads without errors
- [ ] Unit tests pass
- [ ] No business code exists

---

## Deliverables
- Full file replacements with file path headers
- New service template only
- README explaining how to copy the template for new services
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w typecheck`
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/_template/package.json`
- `/services/_template/tsconfig.json`
- `/services/_template/src/main.ts`
- `/services/_template/src/app.module.ts`
- `/services/_template/src/app.controller.ts`
- `/services/_template/src/health/health.controller.ts`
- `/services/_template/src/common/filters/http-exception.filter.ts`
- `/services/_template/src/common/middleware/correlation-id.middleware.ts`
- `/services/_template/test/app.spec.ts`
- `/services/_template/README.md`

---

## Notes for Copilot
- Follow NestJS best practices (v10+)
- Integrate observability libs without hard dependencies
- Keep template clean and minimal
- This template will be cloned for **every** service
