<!-- copilot-docs/security-observability-baseline.md -->
# Security & Observability Baseline (MVP)

This baseline is mandatory for all services/apps.

---

## 1) Security baseline
### Auth
- User auth via JWT (MVP)

### Authorization
- RBAC enforced on all write endpoints
- Outlet-scoped roles enforced (tenant/outlet scope)

### Sensitive operations (must be audited)
- Discounts / voids / refunds
- Cash drawer open/close + reconciliation
- User/role changes
- Invoice issuance + credit notes

### Hardening
- Input validation for all endpoints
- Rate limiting for auth + write-heavy routes
- Request body size limits
- No secrets in logs
- Safe error responses

---

## 2) Observability baseline
### Logging
- JSON structured logs
- Include: `correlationId`, `tenantId`, `outletId` (when available)

### Tracing
- OpenTelemetry request spans (baseline)

### Metrics
- request_count
- request_duration
- error_count

### Health
- `/healthz` liveness
- `/readyz` readiness (if applicable)

**Last updated:** 2025-12-25
