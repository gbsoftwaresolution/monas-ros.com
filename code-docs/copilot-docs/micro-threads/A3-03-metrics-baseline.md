<!-- copilot-docs/micro-threads/A3-03-metrics-baseline.md -->
# Micro-thread A3-03 — Metrics Baseline (Request Count / Duration / Errors)

**Epic:** A — Repo Foundation  
**Thread:** A3 — Observability Baseline

---

## Goal (1 sentence)
Introduce a **minimal, standard metrics layer** so all backend services expose consistent **request count, duration, and error metrics** for basic operational visibility.

---

## Scope — IN
- Extend `libs/observability` with metrics utilities
- Standard HTTP metrics:
  - request_count
  - request_duration (histogram)
  - request_errors
- Labels/tags:
  - service
  - route (normalized)
  - method
  - status (class or code)
- `/metrics` endpoint (Prometheus-compatible text format)
- Environment-driven enable/disable

## Scope — OUT
- No business/domain metrics
- No SLO/alerting rules
- No external exporters or agents
- No frontend metrics
- No dashboards

---

## Affected service/app
- `libs/observability` (extend)
- Backend service template (usage notes only)

---

## Data model changes
- None

---

## APIs / Events
- HTTP GET `/metrics` (service-local, read-only)

---

## Security & RBAC
- Metrics endpoint must:
  - Be read-only
  - Avoid sensitive labels or values
  - Be disable-able via environment variable

---

## Audit requirements
- Metrics do NOT replace audit logs
- No audit events added in this thread

---

## Observability
- Metrics only (this thread)
- Logging (A3-01) and Tracing (A3-02) already implemented

---

## Acceptance criteria (checkbox)
- [ ] `libs/observability` exports metrics helpers usable by NestJS services
- [ ] HTTP requests emit count, duration, and error metrics
- [ ] Metrics endpoint returns valid Prometheus text format
- [ ] Metrics can be disabled via environment variable
- [ ] No sensitive data appears in metrics labels

---

## Deliverables
- Full file replacements with file path headers
- Updated library code + README
- Example usage snippet
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w typecheck`

---

## Files to be created / updated (expected)
- `/libs/observability/src/metrics.ts`
- `/libs/observability/src/index.ts`
- `/libs/observability/README.md`
- `/libs/observability/package.json` (if deps added)

---

## Notes for Copilot
- Prefer Prometheus-style metrics
- Keep implementation lightweight and stable
- Normalize route labels to avoid high cardinality
- Design so dashboards/alerts can be added later without changes
