<!-- copilot-docs/micro-threads/D1-02-invoicing-data-model.md -->
# Micro-thread D1-02 — Invoicing Data Model (Invoice, TaxLines, Numbering, Fiscal Snapshot)

**Epic:** D — Compliance & Finance  
**Thread:** D1 — Invoicing & Tax

---

## Goal (1 sentence)
Define a **compliance-ready invoicing data model** that supports **VAT (GCC) and GST (India)** with immutable fiscal snapshots and jurisdiction-safe numbering.

---

## Scope — IN
- Define invoicing entities:
  - Invoice
  - InvoiceLine
  - InvoiceTaxLine
  - InvoiceNumberSeries
- Support VAT (GCC) and GST (India)
- Immutable fiscal snapshot from Order + Pricing
- Country-aware tax structure
- Prisma schema (or chosen ORM)
- Database migrations
- Repository/data-access layer
- Indexes for compliance queries

## Scope — OUT
- No tax calculation engine yet (comes in D1-03)
- No invoice APIs yet (comes in D1-04)
- No PDF generation
- No government e-invoicing integrations
- No accounting exports

---

## Affected service/app
-- `/services/invoicing-tax-service`

---

## Data model changes
### Entity: Invoice
- id
- tenantId
- outletId
- orderId
- invoiceNumber
- invoiceDate
- currency
- subtotal
- taxTotal
- grandTotal
- status (ISSUED / VOIDED)
- country
- fiscalSnapshot (JSON)
- createdAt / updatedAt

### Entity: InvoiceLine
- id
- invoiceId
- itemNameSnapshot
- qty
- unitPriceSnapshot
- lineTotal

### Entity: InvoiceTaxLine
- id
- invoiceId
- taxType (VAT / GST)
- taxRate
- taxableAmount
- taxAmount

### Entity: InvoiceNumberSeries
- id
- tenantId
- outletId
- prefix
- nextNumber
- fiscalYear
- country

---

## APIs / Events
- None (data layer only)

---

## Security & Compliance
- Invoices are immutable once issued
- Numbering gaps prevented via transactions
- Fiscal snapshot ensures audit safety

---

## Audit requirements
- Schema supports future audit hooks
- Invoice issuance will be audited later

---

## Observability
- DB errors logged via structured logger
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly
- [ ] Number series enforces uniqueness
- [ ] VAT/GST structures supported
- [ ] Invoice snapshot immutable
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
-- `/services/invoicing-tax-service/prisma/schema.prisma`
-- `/services/invoicing-tax-service/prisma/migrations/**`
-- `/services/invoicing-tax-service/src/invoicing/repositories/*.ts`
-- `/services/invoicing-tax-service/src/invoicing/constants/tax-type.ts`
-- `/services/invoicing-tax-service/test/*.spec.ts`
-- `/services/invoicing-tax-service/README.md`

---

## Notes for Copilot
- Treat invoices as legally immutable
- Avoid recomputation from live order data
- Design numbering to satisfy audits
- This schema is compliance-critical
