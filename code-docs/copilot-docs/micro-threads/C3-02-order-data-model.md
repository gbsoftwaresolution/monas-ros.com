<!-- copilot-docs/micro-threads/C3-02-order-data-model.md -->
# Micro-thread C3-02 — Order Data Model (Order, Lines, Modifiers, Totals, State)

**Epic:** C — Restaurant Core Services  
**Thread:** C3 — Orders

---

## Goal (1 sentence)
Define the **canonical order data model** with migrations to support the full MVP **order lifecycle**, including items, modifiers, totals, payments linkage, and state transitions.

---

## Scope — IN
- Define order entities:
  - Order
  - OrderLine
  - OrderLineModifier
  - OrderDiscount (header-level)
  - OrderPaymentRef (link to payment-service)
  - IdempotencyKey (write dedupe)
- Support order channels:
  - POS
  - KIOSK (future)
  - ONLINE (future)
- Support essential lifecycle states:
  - DRAFT
  - PLACED
  - PAID
  - SENT_TO_KITCHEN
  - COMPLETED
  - CANCELED
  - REFUNDED (optional, for MVP)
- Totals model:
  - subtotal
  - discountsTotal
  - taxTotal (computed later by invoicing/tax; store snapshot)
  - grandTotal
  - currency
- Prisma schema (or chosen ORM)
- Database migrations
- Repository/data-access layer
- Indexes for hot reads (outletId, createdAt, status)

## Scope — OUT
- No APIs yet (comes in C3-03+)
- No kitchen tickets (comes in C4)
- No invoice issuance (comes in D2)
- No promotions engine
- No split bills
- No table/room management

---

## Affected service/app
- `/services/order-service`

---

## Data model changes
### Entity: Order (summary)
- id
- tenantId
- outletId
- channel (POS/ONLINE/KIOSK)
- status (enum)
- customerName (optional, MVP)
- notes (optional)
- currency
- subtotal
- discountsTotal
- taxTotal
- grandTotal
- createdAt / updatedAt

### Entity: OrderLine
- id
- orderId
- itemId (catalog item)
- itemNameSnapshot (localized fields optional)
- qty
- unitPriceSnapshot
- lineTotal
- createdAt / updatedAt

### Entity: OrderLineModifier
- id
- orderLineId
- modifierId
- modifierNameSnapshot
- qty
- unitPriceSnapshot
- lineTotal

### Entity: OrderDiscount
- id
- orderId
- type (PERCENT / AMOUNT)
- value
- reason
- approvedByUserId (nullable)
- amountApplied

### Entity: OrderPaymentRef
- id
- orderId
- paymentIntentId
- status (PENDING/CAPTURED/REFUNDED)

### Entity: IdempotencyKey
- id
- tenantId
- outletId
- key
- route
- requestHash
- responseBody (JSON)
- createdAt
- expiresAt

---

## APIs / Events
- None (data layer only)

---

## Security & RBAC
- Tenant + outlet scoping enforced at schema level
- Idempotency prevents duplicate charges/orders
- No sensitive payment data stored (only references)

---

## Audit requirements
- No audit events emitted yet
- Schema supports adding audit hooks on state transitions

---

## Observability
- DB errors logged via structured logger
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly
- [ ] Status enum supports MVP lifecycle
- [ ] Line + modifier snapshots can support receipt printing
- [ ] Idempotency schema supports write dedupe
- [ ] Repository tests pass

---

## Deliverables
- Full file replacements with file path headers
- Prisma schema + migrations
- Repository layer + tests
- Commands to verify:
  - `pnpm -w test`
  - Apply migrations locally

---

## Files to be created / updated (expected)
- `/services/order-service/prisma/schema.prisma`
- `/services/order-service/prisma/migrations/**`
- `/services/order-service/src/orders/repositories/*.ts`
- `/services/order-service/src/orders/constants/order-status.ts`
- `/services/order-service/test/*.spec.ts`
- `/services/order-service/README.md`

---

## Notes for Copilot
- Treat snapshots as immutable for receipts and audits
- Keep payment linkage reference-only (no PAN, no secrets)
- Index for outlet + date queries (reports, POS history)
- This schema should not be rewritten later
