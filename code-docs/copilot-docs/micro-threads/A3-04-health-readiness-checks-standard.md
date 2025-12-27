<!-- copilot-docs/micro-threads/A3-04-health-readiness-checks-standard.md -->
# Micro-thread A3-04 — Health & Readiness Checks Standard
**Epic:** A — Repo Foundation  
**Thread:** A3 — Observability Baseline

## Goal (1 sentence)
Introduce a **standard liveness and readiness interface** so all backend services expose consistent `/healthz` and `/readyz` endpoints without leaking sensitive details.

## Scope — IN
- Extend `libs/observability` with health helpers
- Standard endpoints:
  - `/healthz` (liveness)
  - `/readyz` (readiness)
- Readiness checks framework (pluggable checks)
- Environment-driven enable/disable
- Safe, minimal responses (no secrets)

## Scope — OUT
- No service-specific readiness checks (DB/Rabbit/etc.) beyond the generic framework
- No dashboards/alerts
- No Kubernetes manifests

## Affected service/app
- `libs/observability` (extend)
- Backend service template (usage notes only)

## Data model changes
- Tables/entities: none
- New fields: none
- Migration notes: none

## APIs / Events
- Endpoints added/changed:
  - `GET /healthz`
  - `GET /readyz`
- Events emitted/consumed (AsyncAPI): none

## Security & RBAC
- Roles allowed:
  - Health endpoints are read-only; allow unauthenticated access by default
- Approvals required:
  - None

## Audit requirements
- Must emit audit events for: none

## Observability
- Logs: optional (do not log per-request unless needed)
- Metrics: not required here
- Traces: not required here

## Acceptance criteria (checkbox)
- [ ] `libs/observability` exports health/readiness helpers usable by NestJS services
- [ ] `/healthz` returns `200` when enabled
- [ ] `/readyz` returns `200` when all checks pass, else `503`
- [ ] Endpoints can be disabled via environment variable
- [ ] Responses do not include sensitive data or stack traces

## Deliverables
- Full file replacements (with file path header comment)
- Commands to verify: `pnpm -w lint`, `pnpm -w typecheck`
