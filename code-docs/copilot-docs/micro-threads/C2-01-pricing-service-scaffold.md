<!-- copilot-docs/micro-threads/C2-01-pricing-service-scaffold.md -->
# Micro-thread C2-01 — Pricing Service Scaffold

**Epic:** C — Restaurant Core Services  
**Thread:** C2 — Pricing

---

## Goal (1 sentence)
Create the **Pricing service scaffold** by cloning the canonical service template, preparing the foundation for **price books and channel-aware pricing**.

---

## Scope — IN
- Clone `/services/_template` into `/services/pricing-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Pricing service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No pricing domain models yet
- No APIs yet (comes in C2-02+)
- No discounts/promotions
- No tax logic
- No cross-service calls

---

## Affected service/app
- `/services/pricing-service`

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
- Service labeled as `pricing-service`

---

## Acceptance criteria (checkbox)
- [ ] `pricing-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No pricing business logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/pricing-service`
- README updated for Pricing service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/pricing-service/**` (all files cloned and renamed)
- `/services/pricing-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Do NOT add domain models yet
- This is pure scaffolding
