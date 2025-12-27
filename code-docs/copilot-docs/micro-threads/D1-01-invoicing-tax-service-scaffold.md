<!-- copilot-docs/micro-threads/D1-01-invoicing-tax-service-scaffold.md -->
# Micro-thread D1-01 — Invoicing & Tax Service Scaffold

**Epic:** D — Compliance & Finance  
**Thread:** D1 — Invoicing & Tax

---

## Goal (1 sentence)
Create the **Invoicing & Tax service scaffold** by cloning the canonical service template, preparing the foundation for **VAT/GST calculation, invoices, and fiscal artifacts** for GCC and India.

---

## Scope — IN
-- Clone `/services/_template` into `/services/invoicing-tax-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Invoicing service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully

## Scope — OUT
- No tax rules engine yet
- No invoice data model yet (comes in D1-02)
- No APIs yet (comes in D1-03+)
- No e-invoicing integrations (ZATCA, etc.)
- No PDF generation

---

## Affected service/app
-- `/services/invoicing-tax-service`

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
- Service labeled as `invoicing-tax-service`

---

- ## Acceptance criteria (checkbox)
- [ ] `invoicing-tax-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No invoicing/tax logic exists yet

---

## Deliverables
- Full file replacements with file path headers
-- New service created under `/services/invoicing-tax-service`
- README updated for Invoicing service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
-- `/services/invoicing-tax-service/**` (all files cloned and renamed)
-- `/services/invoicing-tax-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Keep compliance in mind (VAT/GST)
- This is pure scaffolding
