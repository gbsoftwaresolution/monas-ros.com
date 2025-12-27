<!-- copilot-docs/micro-threads/C4-01-kitchen-service-scaffold.md -->
# Micro-thread C4-01 — Kitchen Service Scaffold (KDS / Ticketing)

**Epic:** C — Restaurant Core Services  
**Thread:** C4 — Kitchen (KDS)

---

## Goal (1 sentence)
Create the **Kitchen (KDS) service scaffold** by cloning the canonical service template, preparing the foundation for **kitchen tickets, preparation flow, and status updates**.

---

## Scope — IN
- Clone `/services/_template` into `/services/kitchen-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Kitchen service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No kitchen domain models yet
- No ticket APIs yet (comes in C4-02+)
- No order state updates yet
- No printer/KDS hardware integration
- No cross-service calls

---

## Affected service/app
- `/services/kitchen-service`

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
- Service labeled as `kitchen-service`

---

## Acceptance criteria (checkbox)
- [ ] `kitchen-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No kitchen business logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/kitchen-service`
- README updated for Kitchen service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/kitchen-service/**` (all files cloned and renamed)
- `/services/kitchen-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Do NOT add domain models yet
- This is pure scaffolding
