<!-- copilot-docs/micro-threads/C5-01-payment-service-scaffold.md -->
# Micro-thread C5-01 — Payment Service Scaffold

**Epic:** C — Restaurant Core Services  
**Thread:** C5 — Payments

---

## Goal (1 sentence)
Create the **Payment service scaffold** by cloning the canonical service template, preparing a secure foundation for **payment intents, captures, and refunds**.

---

## Scope — IN
- Clone `/services/_template` into `/services/payment-service`
- Rename service identifiers (name, ports, service labels)
- Environment variables specific to Payment service
- Observability (logs, traces, metrics) inherited from template
- Health, readiness, metrics, Swagger endpoints functional
- Test harness runs successfully
- Security hardening defaults enabled

## Scope — OUT
- No payment provider integration yet
- No card data handling
- No APIs yet (comes in C5-02+)
- No webhooks
- No order updates

---

## Affected service/app
- `/services/payment-service`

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

## Security & Compliance
- PCI mindset from day one:
  - No PAN storage
  - No CVV handling
- Secrets loaded via env only
- Auth skeleton present (JWT verify only)
- No role/permission checks yet

---

## Audit requirements
- No audit events emitted

---

## Observability
- Logs, traces, metrics enabled
- Service labeled as `payment-service`

---

## Acceptance criteria (checkbox)
- [ ] `payment-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No payment logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/payment-service`
- README updated for Payment service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/payment-service/**` (all files cloned and renamed)
- `/services/payment-service/README.md`

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Ensure no references to `_template` remain
- Treat this service as compliance-sensitive
- This is pure scaffolding
