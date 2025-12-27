<!-- copilot-docs/micro-threads/C5-04-refund-apis.md -->
# Micro-thread C5-04 — Refund APIs (Partial & Full Refunds)

**Epic:** C — Restaurant Core Services  
**Thread:** C5 — Payments

---

## Goal (1 sentence)
Expose **secure, idempotent refund APIs** to support **full and partial refunds** while maintaining strict payment state integrity.

---

## Scope — IN
- REST APIs for:
  - Create refund (full or partial)
  - List refunds by payment or order
- Validation rules:
  - Refund amount ≤ captured amount
  - Multiple partial refunds allowed until fully refunded
  - Only CAPTURED charges refundable
- Idempotency support on refund creation
- RBAC enforcement:
  - `payment:refund`
  - `payment:view`
- Tenant/outlet scoping from JWT context
- Swagger documentation

## Scope — OUT
- No provider webhook handling
- No chargebacks/disputes
- No accounting exports
- No audit events yet

---

## Affected service/app
- `/services/payment-service`

---

## Data model changes
- None (uses schema from C5-02)

---

## APIs / Events
### Refunds
- `POST /refunds`
- `GET /refunds`
- `GET /refunds/:id`

---

## Security & Compliance
- Authentication required
- Strict validation of refundable amounts
- No sensitive payment data stored or returned
- Idempotency mandatory to prevent double refunds

---

## Audit requirements
- No audit events emitted yet
- Structure code to add audit hooks later

---

## Observability
- Refund creation logged (info)
- Invalid refund attempts logged (warn)
- Errors logged with correlationId

---

## Acceptance criteria (checkbox)
- [ ] Full refund works correctly
- [ ] Partial refunds accumulate correctly
- [ ] Over-refund attempts are rejected
- [ ] RBAC denies unauthorized access
- [ ] Idempotency prevents duplicate refunds
- [ ] Unit + E2E tests cover refund flows

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- Refund calculation logic
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/payment-service/src/payments/controllers/refund.controller.ts`
- `/services/payment-service/src/payments/services/refund.service.ts`
- `/services/payment-service/src/payments/dto/refund.dto.ts`
- `/services/payment-service/test/refund.e2e-spec.ts`
- `/services/payment-service/README.md`

---

## Notes for Copilot
- Always compute refundable balance server-side
- Enforce transactional consistency
- Never expose provider internals
- This completes MVP Payments
