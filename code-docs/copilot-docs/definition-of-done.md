<!-- copilot-docs/definition-of-done.md -->
# Definition of Done (Enterprise-Grade Gates)

A micro-thread is **DONE** only if all applicable checks pass.

---

## 1) Engineering Gates
- ✅ Lint + typecheck pass
- ✅ Unit tests pass (integration tests where specified)
- ✅ DB migrations created and reversible
- ✅ OpenAPI/AsyncAPI updated and validated in CI (if applicable)
- ✅ Input validation on all endpoints
- ✅ RBAC enforced on all write endpoints
- ✅ No secrets in logs
- ✅ Idempotency on relevant write endpoints
- ✅ Outbox pattern used where events are emitted (when event bus is present)

---

## 2) Operational Gates
- ✅ Structured JSON logs with `correlationId`
- ✅ Tracing spans (OpenTelemetry) for request + DB calls (baseline)
- ✅ Metrics for request count/duration/errors (baseline)
- ✅ Health endpoint `/healthz` and readiness checks
- ✅ Runbook note: operate + rollback + debug

---

## 3) UX Gates (Apps)
- ✅ Arabic-first RTL + English i18n
- ✅ Core flows do not block on avoidable network round-trips
- ✅ Primary actions accessible and clear in both locales

---

## 4) Security Gates
- ✅ Rate limiting where appropriate (auth, write-heavy endpoints)
- ✅ Request size limits for POST/PUT
- ✅ Safe error responses (no stack traces)
- ✅ Audit events for sensitive actions (discount/void/refund/cash/user/role)

---

**Last updated:** 2025-12-25
