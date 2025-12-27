<!-- copilot-docs/micro-threads/A3-02-tracing-baseline-opentelemetry.md -->
# Micro-thread A3-02 — Tracing Baseline (OpenTelemetry Hooks)

**Epic:** A — Repo Foundation  
**Thread:** A3 — Observability Baseline

---

## Goal (1 sentence)
Introduce a **standard tracing foundation** using **OpenTelemetry** so all backend services can emit consistent request and internal spans without vendor lock-in.

---

## Scope — IN
- Extend `libs/observability` with tracing utilities
- OpenTelemetry setup for:
  - HTTP request spans
  - Basic child spans for internal operations
- Context propagation via correlationId
- Environment-driven enable/disable for tracing
- No external exporter configuration beyond a console/no-op exporter

## Scope — OUT
- No metrics (comes in A3-03)
- No vendor exporters (Jaeger, Tempo, Datadog, etc.)
- No frontend tracing
- No business-specific spans
- No performance tuning

---

## Affected service/app
- `libs/observability` (extend)
- Backend service template (usage notes only)

---

## Data model changes
- None

---

## APIs / Events
- None

---

## Security & RBAC
- Tracing must:
  - Avoid recording sensitive payloads
  - Never include secrets in span attributes

---

## Audit requirements
- Tracing does NOT replace audit logs
- No audit events added in this thread

---

## Observability
- Tracing only (this thread)
- Logging already implemented in A3-01
- Metrics deferred to A3-03

---

## Acceptance criteria (checkbox)
- [ ] `libs/observability` exports tracing helpers usable by NestJS services
- [ ] HTTP requests create root spans automatically
- [ ] Child spans can be created manually
- [ ] Correlation ID is linked to trace context
- [ ] Tracing can be disabled via environment variable
- [ ] No external exporter dependency required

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
- `/libs/observability/src/tracing.ts`
- `/libs/observability/src/index.ts`
- `/libs/observability/README.md`
- `/libs/observability/package.json` (if deps added)

---

## Notes for Copilot
- Use OpenTelemetry API (stable) only
- Keep implementation minimal and extensible
- Default exporter should be console or no-op
- Design so metrics can hook into same context later
