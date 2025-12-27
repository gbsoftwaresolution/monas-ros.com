<!-- copilot-docs/micro-threads/D2-01-reporting-analytics-service-scaffold.md -->
# Micro-thread D2-01 — Reporting & Analytics Service Scaffold

**Epic:** D — Compliance & Finance  
**Thread:** D2 — Reporting & Analytics

---

## Goal (1 sentence)
Create the **Reporting & Analytics service scaffold** by cloning the canonical service template, preparing a foundation for **sales, tax, and kitchen KPI reporting** without impacting transactional services.

---

## Scope — IN
- Clone `/services/_template` into `/services/reporting-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Reporting service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No reporting data model yet (comes in D2-02)
- No ETL/aggregation jobs yet
- No APIs yet (comes in D2-03+)
- No BI dashboards
- No cross-service writes

---

## Affected service/app
- `/services/reporting-service`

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
- No audit events emitted

---

## Observability
- Logs, traces, metrics enabled
- Service labeled as `reporting-service`

---

## Acceptance criteria (checkbox)
- [ ] `reporting-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No reporting logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/reporting-service`
- README updated for Reporting service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/reporting-service/**` (all files cloned and renamed)
- `/services/reporting-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Reporting is read-heavy: keep design oriented to query performance
- This is pure scaffolding
