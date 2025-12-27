<!-- copilot-docs/micro-threads/C1-02-catalog-data-model.md -->
# Micro-thread C1-02 — Catalog Data Model (Items, Modifiers, Combos, Menu, Translations)

**Epic:** C — Restaurant Core Services  
**Thread:** C1 — Catalog

---

## Goal (1 sentence)
Define the **canonical catalog data model** with migrations to support **items, modifiers, combos, menus, and multi-language translations** for POS, KDS, and ordering channels.

---

## Scope — IN
- Define catalog entities:
  - Item
  - ModifierGroup
  - Modifier
  - Combo
  - ComboItem
  - Menu
  - MenuSection
  - MenuItem
  - Translation (generic, reusable)
- Prisma schema (or chosen ORM)
- Database migrations
- Repository/data-access layer
- Validation rules at data level (constraints)
- Support Arabic + English from day one

## Scope — OUT
- No APIs yet (comes in C1-03)
- No pricing logic (comes in C2)
- No availability schedules yet
- No inventory linkage
- No data seeding beyond minimal dev fixtures (optional)

---

## Affected service/app
- `/services/catalog-service`

---

## Data model changes
### Core entities (summary)
- **Item**
  - id, sku, type (FOOD/BEVERAGE), status
- **ModifierGroup**
  - id, selectionType (SINGLE/MULTI), min, max
- **Modifier**
  - id, modifierGroupId
- **Combo**
  - id, status
- **Menu**
  - id, version, status
- **MenuSection**
  - id, menuId, sortOrder
- **MenuItem**
  - id, menuSectionId, itemId

### Translation
- entityType
- entityId
- locale (ar, en)
- field (name, description)
- value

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
- Schema supports future audit logging

---

## Observability
- DB errors logged via structured logger
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly
- [ ] Schema supports Arabic + English translations
- [ ] Referential integrity enforced
- [ ] No pricing fields present
- [ ] Repository tests pass

---

## Deliverables
- Full file replacements with file path headers
- Prisma schema + migrations
- Repository layer + tests
- Optional dev seed script
- Commands to verify:
  - `pnpm -w test`
  - Apply migrations locally

---

## Files to be created / updated (expected)
- `/services/catalog-service/prisma/schema.prisma`
- `/services/catalog-service/prisma/migrations/**`
- `/services/catalog-service/src/catalog/repositories/*.ts`
- `/services/catalog-service/src/catalog/seeds/seed.ts` (optional)
- `/services/catalog-service/README.md`

---

## Notes for Copilot
- Keep model normalized but practical
- Translation table must be reusable across entities
- Design for large menus (performance matters)
- This model is the backbone for POS & ordering
