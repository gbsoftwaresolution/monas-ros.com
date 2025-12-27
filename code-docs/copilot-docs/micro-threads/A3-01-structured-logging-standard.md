<!-- copilot-docs/micro-threads/A3-01-structured-logging-standard.md -->
# Micro-thread A3-01 — Structured Logging Standard (libs/observability)

**Epic:** A — Repo Foundation  
**Thread:** A3 — Observability Baseline

---

## Goal (1 sentence)
Define a **single, mandatory structured logging standard** for all backend services, implemented via a shared library, to ensure consistent, queryable logs across environments.

---

## Scope — IN
- Create `libs/observability` logging module (Node/NestJS compatible)
- JSON structured logs with mandatory fields:
  - timestamp (ISO)
  - level
  - service
  - environment
  - correlationId
  - message
- Helper to bind request context (correlationId, tenantId, outletId when present)
- Log levels: error, warn, info, debug
- Safe defaults (no secrets logged)

## Scope — OUT
- No tracing (comes in A3-02)
- No metrics (comes in A3-03)
- No log shipping (ELK/Datadog/etc.)
- No frontend logging
- No framework-specific business logging rules

---

## Affected service/app
- `libs/observability` (new)
- Backend service template usage notes (no service code yet)

---

## Data model changes
- None

---

## APIs / Events
- None

---

## Security & RBAC
- Logging must:
  - Never log secrets (passwords, tokens, card data)
  - Redact known sensitive fields by default

---

## Audit requirements
- Logging is **not** a replacement for audit logs
- This thread must NOT add audit events

---

## Observability
- Logs only (this thread)
- Tracing and metrics explicitly deferred

---

## Acceptance criteria (checkbox)
- [ ] `libs/observability` exports a logger usable by NestJS services
- [ ] Logs are valid JSON (one line per entry)
- [ ] Correlation ID can be injected per request
- [ ] Log level can be controlled via environment variable
- [ ] No secrets appear in log output by default

---

## Deliverables
- Full file replacements with file path headers
- New files only (library code + README)
- Example usage snippet in README
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w typecheck`

---

## Files to be created / updated (expected)
- `/libs/observability/package.json`
- `/libs/observability/tsconfig.json`
- `/libs/observability/src/index.ts`
- `/libs/observability/src/logger.ts`
- `/libs/observability/README.md`

---

## Notes for Copilot
- Prefer lightweight logger (e.g., pino-style interface) but do NOT add external dependencies unless justified
- Keep API minimal and stable
- Assume high log volume in production
- Design for extension by tracing/metrics in later threads
