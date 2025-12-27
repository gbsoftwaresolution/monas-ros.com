<!-- copilot-docs/micro-threads/C3-03-order-draft-apis.md -->
# Micro-thread C3-03 — Order Create & Line APIs (DRAFT State)

**Epic:** C — Restaurant Core Services  
**Thread:** C3 — Orders

---

## Goal (1 sentence)
Expose **RBAC-protected APIs** to create and mutate orders in the **DRAFT** state, enabling POS to build carts safely before payment.

---

## Scope — IN
- REST APIs for:
  - Create order (DRAFT)
  - Add/update/remove order lines
  - Add/update/remove modifiers
  - Apply/remove header discounts (manual)
  - Recalculate totals deterministically
- Idempotency support for create/update
- RBAC enforcement (order:create / order:edit)
- Outlet scoping from JWT context
- Swagger documentation

## Scope — OUT
- No payment capture
- No kitchen dispatch
- No order placement/finalization (comes in C3-04)
- No split bills
- No promotions engine
- No audit events yet

---

## Affected service/app
- `/services/order-service`

---

## Data model changes
- None (uses schema from C3-02)

---

## APIs / Events
### Orders
- `POST /orders` (create DRAFT)
- `GET /orders/:id`
- `PATCH /orders/:id`

### Order Lines
- `POST /orders/:id/lines`
- `PATCH /orders/:id/lines/:lineId`
- `DELETE /orders/:id/lines/:lineId`

### Modifiers
- `POST /orders/:id/lines/:lineId/modifiers`
- `PATCH /orders/:id/lines/:lineId/modifiers/:modifierId`
- `DELETE /orders/:id/lines/:lineId/modifiers/:modifierId`

### Discounts
- `POST /orders/:id/discounts`
- `DELETE /orders/:id/discounts/:discountId`

---

## Security & RBAC
- Authentication required
- Permissions:
  - `order:create`
  - `order:edit`
- Only DRAFT orders are mutable
- Outlet isolation enforced strictly

---

## Audit requirements
- No audit events yet
- Structure code to emit audit on place/pay later

---

## Observability
- Order mutations logged (info)
- Validation failures logged (warn)
- Errors logged with correlationId

---

## Acceptance criteria (checkbox)
- [ ] Orders can be created in DRAFT
- [ ] Lines and modifiers can be mutated
- [ ] Totals recalc correctly on every change
- [ ] Non-DRAFT mutations are rejected
- [ ] RBAC denies unauthorized access
- [ ] Unit + E2E tests cover core flows

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- Totals calculation logic
- Idempotency handling
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/order-service/src/orders/controllers/order.controller.ts`
- `/services/order-service/src/orders/services/order.service.ts`
- `/services/order-service/src/orders/dto/*.ts`
- `/services/order-service/test/order-draft.e2e-spec.ts`
- `/services/order-service/README.md`

---

## Notes for Copilot
- Treat totals as deterministic, server-side only
- Validate modifier constraints against Catalog
- Do NOT allow price overrides
- This is the POS cart engine
