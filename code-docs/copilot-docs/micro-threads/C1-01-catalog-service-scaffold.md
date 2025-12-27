<!-- copilot-docs/micro-threads/C1-01-catalog-service-scaffold.md -->
# Micro-thread C1-01 — Catalog Service Scaffold

**Epic:** C — Restaurant Core Services  
**Thread:** C1 — Catalog

---

## Goal (1 sentence)
Create the **Catalog service scaffold** by cloning the canonical service template, preparing the foundation for items, modifiers, menus, and combos.

---

## Scope — IN
- Clone `/services/_template` into `/services/catalog-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Catalog service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No catalog domain models yet
- No APIs yet (comes in C1-02+)
- No pricing logic
- No cross-service calls
- No data seeding

---

## Affected service/app
- `/services/catalog-service`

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
- Service labeled as `catalog-service`

---

## Acceptance criteria (checkbox)
- [ ] `catalog-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No catalog business logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/catalog-service`
- README updated for Catalog service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/catalog-service/**` (all files cloned and renamed)
- `/services/catalog-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Do NOT add domain models yet
- This is pure scaffolding
