<!-- copilot-docs/micro-threads/B2-01-tenancy-service-scaffold.md -->
# Micro-thread B2-01 — Tenancy Service Scaffold (Clone from Template)

**Epic:** B — MVP Kernel  
**Thread:** B2 — Tenancy

---

## Goal (1 sentence)
Create the **Tenancy service scaffold** by cloning the canonical NestJS service template, forming the foundation for tenant/brand/outlet management.

---

## Scope — IN
- Clone `/services/_template` into `/services/tenant-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Tenancy service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No tenancy domain models yet
- No APIs yet (comes in B2-02)
- No cross-service calls
- No data seeding

---

## Affected service/app
- `/services/tenant-service`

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
- No role/permission checks

---

## Audit requirements
- No audit events emitted

---

## Observability
- Logs, traces, metrics enabled
- Service labeled as `tenant-service`

---

## Acceptance criteria (checkbox)
- [ ] `tenant-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No tenancy business logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/tenant-service`
- README updated for Tenancy service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/tenant-service/**` (all files cloned and renamed)
- `/services/tenant-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Do NOT add domain models yet
- This is pure scaffolding
