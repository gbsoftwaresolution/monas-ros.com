<!-- copilot-docs/micro-threads/B3-01-audit-service-scaffold.md -->
# Micro-thread B3-01 — Audit Service Scaffold (Immutable Audit Log)

**Epic:** B — MVP Kernel  
**Thread:** B3 — Audit Service

---

## Goal (1 sentence)
Create the **Audit service scaffold** by cloning the canonical service template, providing the foundation for an **immutable, append-only audit log**.

---

## Scope — IN
- Clone `/services/_template` into `/services/audit-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Audit service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No audit data model yet
- No audit ingestion APIs yet
- No query/filter APIs yet
- No cross-service integrations

---

## Affected service/app
- `/services/audit-service`

---

## Data model changes
- None

---

## APIs / Events
- Infrastructure endpoints only:
  - `GET /healthz`
  - `GET /readyz`
  - `GET /metrics`
  - Swagger UI

---

## Security & RBAC
- Auth skeleton present but not enforced on routes yet
- No role/permission checks yet

---

## Audit requirements
- This service will own all audit data
- No audit events emitted in this thread

---

## Observability
- Logs, traces, metrics enabled
- Service labeled as `audit-service`

---

## Acceptance criteria (checkbox)
- [ ] `audit-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No audit business logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/audit-service`
- README updated for Audit service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/audit-service/**` (all files cloned and renamed)
- `/services/audit-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Do NOT add audit models yet
- This is pure scaffolding
