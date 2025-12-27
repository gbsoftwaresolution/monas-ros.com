<!-- copilot-docs/micro-threads/C2-02-pricing-data-model.md -->
# Micro-thread C2-02 — Pricing Data Model (PriceBook & PriceBookItem)

**Epic:** C — Restaurant Core Services  
**Thread:** C2 — Pricing

---

## Goal (1 sentence)
Define the **canonical pricing data model** that supports **outlet-aware, channel-aware pricing** while remaining fully decoupled from catalog structure.

---

## Scope — IN
- Define pricing entities:
  - PriceBook
  - PriceBookItem
- Support pricing dimensions:
  - outlet
  - sales channel (POS, Kiosk, Online)
- Effective price lookup rules
- Prisma schema (or chosen ORM)
- Database migrations
- Repository/data-access layer
- Basic constraints and indexes for performance

## Scope — OUT
- No discount/promotions engine
- No tax calculation
- No time-based pricing (happy hour)
- No APIs yet (comes in C2-03)
- No currency conversion logic

---

## Affected service/app
- `/services/pricing-service`

---

## Data model changes
### Entities
- **PriceBook**
  - id
  - tenantId
  - outletId
  - channel (POS / ONLINE / KIOSK)
  - status (ACTIVE / INACTIVE)
  - createdAt / updatedAt

- **PriceBookItem**
  - id
  - priceBookId
  - itemId (catalog item)
  - price
  - currency
  - createdAt / updatedAt

**Rules**
- One ACTIVE PriceBook per (outlet, channel)
- One PriceBookItem per (priceBookId, itemId)

---

## APIs / Events
- None (data layer only)

---

## Security & RBAC
- Tenant + outlet scoping enforced at schema level
- No cross-tenant references allowed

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
- [ ] Uniqueness constraints enforced
- [ ] Schema supports outlet + channel pricing
- [ ] Repository tests pass
- [ ] No pricing logic leaks into Catalog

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
- `/services/pricing-service/prisma/schema.prisma`
- `/services/pricing-service/prisma/migrations/**`
- `/services/pricing-service/src/pricing/repositories/*.ts`
- `/services/pricing-service/README.md`

---

## Notes for Copilot
- Keep pricing model simple and explicit
- Design for fast lookup (POS critical path)
- No derived pricing logic here
- This model will be consumed heavily by Order service
