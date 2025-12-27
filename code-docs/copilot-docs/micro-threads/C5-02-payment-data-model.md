<!-- copilot-docs/micro-threads/C5-02-payment-data-model.md -->
# Micro-thread C5-02 — Payment Data Model (PaymentIntent, Charge, Refund)

**Epic:** C — Restaurant Core Services  
**Thread:** C5 — Payments

---

## Goal (1 sentence)
Define a **PCI-safe, provider-agnostic payment data model** to support payment intents, captures, and refunds without ever storing sensitive card data.

---

## Scope — IN
- Define payment entities:
  - PaymentIntent
  - PaymentCharge
  - PaymentRefund
- Provider-agnostic design (Stripe, Adyen, etc.)
- Link payments to Orders (reference-only)
- Support partial captures and partial refunds
- Prisma schema (or chosen ORM)
- Database migrations
- Repository/data-access layer
- Indexes for reconciliation & reporting

## Scope — OUT
- No payment provider SDK integration yet
- No APIs yet (comes in C5-03)
- No webhooks
- No stored PAN / CVV / card tokens
- No accounting entries

---

## Affected service/app
- `/services/payment-service`

---

## Data model changes
### Entity: PaymentIntent
- id
- tenantId
- outletId
- orderId
- amount
- currency
- status (CREATED / AUTHORIZED / CAPTURED / CANCELED)
- provider
- providerIntentId
- createdAt / updatedAt

### Entity: PaymentCharge
- id
- paymentIntentId
- amount
- currency
- providerChargeId
- status (AUTHORIZED / CAPTURED / FAILED)
- createdAt

### Entity: PaymentRefund
- id
- paymentChargeId
- amount
- currency
- providerRefundId
- status (PENDING / SUCCEEDED / FAILED)
- createdAt

---

## APIs / Events
- None (data layer only)

---

## Security & Compliance
- No sensitive payment data stored
- Provider references only
- Tenant + outlet isolation enforced
- Designed for PCI DSS scope minimization

---

## Audit requirements
- No audit events emitted yet
- Schema supports future audit hooks

---

## Observability
- DB errors logged via structured logger
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly
- [ ] Schema supports partial captures/refunds
- [ ] No sensitive fields exist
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
- `/services/payment-service/prisma/schema.prisma`
- `/services/payment-service/prisma/migrations/**`
- `/services/payment-service/src/payments/repositories/*.ts`
- `/services/payment-service/README.md`

---

## Notes for Copilot
- Treat provider IDs as opaque strings
- Never add card fields
- Design for reconciliation and refunds
- This schema should not be rewritten later
