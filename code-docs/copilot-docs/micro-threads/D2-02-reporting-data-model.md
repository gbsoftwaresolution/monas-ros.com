<!-- copilot-docs/micro-threads/D2-02-reporting-data-model.md -->
# Micro-thread D2-02 — Reporting Data Model (Sales, Tax, Kitchen KPIs)

**Epic:** D — Compliance & Finance  
**Thread:** D2 — Reporting & Analytics

---

## Goal (1 sentence)
Define a **read-optimized reporting data model** for sales, tax, and kitchen KPIs that is safe to query without impacting transactional workloads.

---

## Scope — IN
- Define reporting entities (denormalized, read-optimized):
  - DailySalesSummary
  - ItemSalesSummary
  - TaxSummary
  - PaymentSummary
  - KitchenKpiSummary
- Dimensions:
  - tenantId
  - outletId
  - businessDate
  - channel (POS / ONLINE / KIOSK)
- Aggregation grain:
  - daily (MVP)
- Indexes for time-series queries
- Prisma schema (or chosen ORM)
- Database migrations
- Repository/data-access layer
- Clear separation from transactional schemas

## Scope — OUT
- No APIs yet (comes in D2-03)
- No real-time streaming
- No hourly aggregation
- No BI cube / OLAP engine
- No writes from UI

---

## Affected service/app
- `/services/reporting-service`

---

## Data model changes
### Entity: DailySalesSummary
- id
- tenantId
- outletId
- businessDate
- grossSales
- netSales
- discountsTotal
- taxTotal
- refundsTotal
- ordersCount
- averageOrderValue
- currency

### Entity: ItemSalesSummary
- id
- tenantId
- outletId
- businessDate
- itemId
- itemNameSnapshot
- qtySold
- grossSales

### Entity: TaxSummary
- id
- tenantId
- outletId
- businessDate
- taxType (VAT/GST)
- taxRate
- taxableAmount
- taxAmount

### Entity: PaymentSummary
- id
- tenantId
- outletId
- businessDate
- provider
- method
- capturedAmount
- refundedAmount

### Entity: KitchenKpiSummary
- id
- tenantId
- outletId
- businessDate
- avgPrepTimeSeconds
- ticketsCount
- lateTicketsCount

---

## APIs / Events
- None (data layer only)

---

## Security & RBAC
- Tenant + outlet scoping enforced
- Reporting DB is read-only from API layer

---

## Audit requirements
- Reporting derived from immutable sources (orders, invoices)
- Rebuildable from source-of-truth if needed

---

## Observability
- Aggregation job errors logged
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly
- [ ] Schemas support daily reporting needs
- [ ] Indexes support date-range queries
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
- `/services/reporting-service/prisma/schema.prisma`
- `/services/reporting-service/prisma/migrations/**`
- `/services/reporting-service/src/reporting/repositories/*.ts`
- `/services/reporting-service/src/reporting/constants/*.ts`
- `/services/reporting-service/test/*.spec.ts`
- `/services/reporting-service/README.md`

---

## Notes for Copilot
- Favor denormalization over joins
- Design for dashboard read patterns
- Keep schemas stable; rebuild via jobs if needed
- This model is analytics-facing, not transactional
