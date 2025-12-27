<!-- copilot-docs/micro-threads/C3-04-order-placement-state-transitions.md -->
# Micro-thread C3-04 — Order Placement & State Transitions (DRAFT → PLACED → PAID)

**Epic:** C — Restaurant Core Services  
**Thread:** C3 — Orders

---

## Goal (1 sentence)
Implement **order placement and controlled state transitions** so orders can move from **DRAFT → PLACED → PAID** safely with strict invariants and idempotency.

---

## Scope — IN
- Define state transition rules and enforce them in code
- REST APIs for:
  - Place order (DRAFT → PLACED)
  - Mark paid (PLACED → PAID) using payment reference (no gateway integration yet)
  - Cancel order (DRAFT/PLACED → CANCELED with rules)
- Idempotency support on transitions
- Validation on placement:
  - order must have at least 1 line
  - totals must be consistent
  - required outlet context present
- RBAC enforcement:
  - `order:place`
  - `order:pay`
  - `order:cancel`
- Emit internal domain events (in-process) for later async wiring

## Scope — OUT
- No payment gateway integration (comes in C5)
- No refunds (future)
- No kitchen dispatch (comes in C4)
- No invoicing/tax issuance
- No table management

---

## Affected service/app
- `/services/order-service`

---

## Data model changes
- Minimal additions if needed:
  - placedAt
  - paidAt
  - canceledAt
  - canceledReason

---

## APIs / Events
### Transitions
- `POST /orders/:id/place`
- `POST /orders/:id/pay`
- `POST /orders/:id/cancel`

---

## Security & RBAC
- Authentication required
- Enforce strict allowed transitions
- Outlet scope enforced strictly
- Standardized 409 errors on invalid transitions

---

## Audit requirements
- No audit events emitted yet (hook later)
- Structure code to add audit on transitions in later thread

---

## Observability
- Transition actions logged (info)
- Invalid transitions logged (warn)
- Errors logged with correlationId

---

## Acceptance criteria (checkbox)
- [ ] DRAFT orders can be placed
- [ ] PLACED orders can be marked paid with payment reference
- [ ] Invalid transitions return 409
- [ ] Cancel rules enforced
- [ ] Idempotent transitions prevent duplicates
- [ ] Unit + E2E tests cover transitions

---

## Deliverables
- Full file replacements with file path headers
- Controllers/services for transitions
- State machine implementation + tests
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/order-service/src/orders/services/order-transition.service.ts`
- `/services/order-service/src/orders/controllers/order-transition.controller.ts`
- `/services/order-service/src/orders/constants/order-status.ts` (if extended)
- `/services/order-service/prisma/schema.prisma`
- `/services/order-service/prisma/migrations/**`
- `/services/order-service/test/order-transition.e2e-spec.ts`
- `/services/order-service/README.md`

---

## Notes for Copilot
- Model transitions as a small explicit state machine
- Use transactions for status updates
- Idempotency is mandatory for transition endpoints
- Keep payment as reference-only (no gateway)
