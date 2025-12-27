<!-- copilot-docs/micro-threads/C5-03-payment-intent-apis.md -->
# Micro-thread C5-03 — Payment Intent APIs (Create, Authorize, Capture)

**Epic:** C — Restaurant Core Services  
**Thread:** C5 — Payments

---

## Goal (1 sentence)
Expose **secure, idempotent APIs** to create payment intents, authorize payments, and capture funds while remaining **provider-agnostic**.

---

## Scope — IN
- REST APIs for:
  - Create PaymentIntent
  - Authorize PaymentIntent (reference-only, provider simulated)
  - Capture PaymentIntent (full or partial)
- Idempotency support on all write operations
- Validation rules:
  - Order must be in PLACED state
  - Amount must match order total (or partial rules)
- RBAC enforcement:
  - `payment:create`
  - `payment:authorize`
  - `payment:capture`
- Tenant/outlet scoping from JWT context
- Swagger documentation

## Scope — OUT
- No real payment provider SDK yet
- No refunds (comes in C5-04)
- No webhooks
- No async processing
- No audit events yet

---

## Affected service/app
- `/services/payment-service`

---

## Data model changes
- None (uses schema from C5-02)

---

## APIs / Events
### Payment Intents
- `POST /payment-intents`
- `POST /payment-intents/:id/authorize`
- `POST /payment-intents/:id/capture`

---

## Security & Compliance
- Authentication required
- No card data in requests
- Provider calls abstracted behind interfaces
- Idempotency mandatory for POS reliability

---

## Audit requirements
- No audit events emitted yet
- Structure code to add audit hooks later

---

## Observability
- Payment lifecycle events logged (info)
- Errors logged with correlationId
- No sensitive values logged

---

## Acceptance criteria (checkbox)
- [ ] PaymentIntent can be created for valid order
- [ ] Authorization transitions state correctly
- [ ] Capture transitions state correctly
- [ ] Invalid state transitions rejected
- [ ] Idempotency prevents duplicate charges
- [ ] Unit + E2E tests cover intent flows

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- State transition logic
- Idempotency handling
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/payment-service/src/payments/controllers/payment-intent.controller.ts`
- `/services/payment-service/src/payments/services/payment-intent.service.ts`
- `/services/payment-service/src/payments/dto/*.ts`
- `/services/payment-service/test/payment-intent.e2e-spec.ts`
- `/services/payment-service/README.md`

---

## Notes for Copilot
- Keep provider logic behind interface
- Enforce strict state machine
- Never trust client-provided amounts
- This enables real money flow later
