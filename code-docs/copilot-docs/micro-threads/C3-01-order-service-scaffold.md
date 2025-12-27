<!-- copilot-docs/micro-threads/C3-01-order-service-scaffold.md -->
# Micro-thread C3-01 — Order Service Scaffold

**Epic:** C — Restaurant Core Services  
**Thread:** C3 — Orders

---

## Goal (1 sentence)
Create the **Order service scaffold** by cloning the canonical service template, preparing the foundation for **order lifecycle, payments, and kitchen integration**.

---

## Scope — IN
- Clone `/services/_template` into `/services/order-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Order service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No order domain models yet
- No APIs yet (comes in C3-02+)
- No payment gateway integration
- No kitchen/KDS logic
- No inventory updates
- No cross-service calls

---

## Affected service/app
- `/services/order-service`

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
- Service labeled as `order-service`

---

## Acceptance criteria (checkbox)
- [ ] `order-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No order business logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/order-service`
- README updated for Order service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/order-service/**` (all files cloned and renamed)
- `/services/order-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Do NOT add domain models yet
- This is pure scaffolding
