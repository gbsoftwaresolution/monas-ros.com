<!-- copilot-docs/micro-threads/B2-02-tenancy-data-model.md -->
# Micro-thread B2-02 — Tenancy Data Model (Tenant / Brand / Outlet / LegalEntity)

**Epic:** B — MVP Kernel  
**Thread:** B2 — Tenancy

---

## Goal (1 sentence)
Define the **core tenancy hierarchy data model** with migrations to support **multi-tenant, multi-brand, multi-outlet** operations across GCC and India.

---

## Scope — IN
- Define tenancy entities:
  - Tenant
  - Brand
  - Outlet
  - LegalEntity
- Prisma schema (or chosen ORM) for tenancy
- Database migrations
- Basic repository/data-access layer
- Seed minimal demo data (optional, flag-controlled)

## Scope — OUT
- No APIs yet (comes in B2-03)
- No cross-service references
- No pricing, tax, or catalog logic
- No soft-delete policies beyond safe defaults

---

## Affected service/app
- `/services/tenant-service`

---

## Data model changes
### Entities
- **Tenant**
  - id
  - name
  - country
  - currency
  - timezone
  - status
  - createdAt / updatedAt

- **Brand**
  - id
  - tenantId
  - name
  - createdAt / updatedAt

- **Outlet**
  - id
  - tenantId
  - brandId
  - name
  - country
  - timezone
  - currency
  - taxRegime (VAT / GST)
  - status
  - createdAt / updatedAt

- **LegalEntity**
  - id
  - tenantId
  - name
  - registrationNumber
  - country
  - taxNumber
  - createdAt / updatedAt

---

## APIs / Events
- None (data layer only)

---

## Security & RBAC
- Foreign keys enforced
- Tenant isolation at schema level
- No cascading deletes that could break audit trails

---

## Audit requirements
- No audit events emitted yet
- Schema supports future audit logging

---

## Observability
- DB errors logged via structured logger
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly to empty database
- [ ] Referential integrity enforced
- [ ] Tenant → Brand → Outlet hierarchy validated
- [ ] Schema supports GCC + India configurations
- [ ] Tests validate basic CRUD at repository level

---

## Deliverables
- Full file replacements with file path headers
- Prisma schema + migration files
- Repository tests
- Optional seed script
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - Apply migrations locally

---

## Files to be created / updated (expected)
- `/services/tenant-service/prisma/schema.prisma`
- `/services/tenant-service/prisma/migrations/**`
- `/services/tenant-service/src/tenancy/repositories/*.ts`
- `/services/tenant-service/src/tenancy/seeds/seed.ts` (optional)
- `/services/tenant-service/README.md`

---

## Notes for Copilot
- Keep hierarchy explicit and simple
- Avoid over-normalization
- Design for country-specific tax/regulatory needs
- This model will be referenced by many services
