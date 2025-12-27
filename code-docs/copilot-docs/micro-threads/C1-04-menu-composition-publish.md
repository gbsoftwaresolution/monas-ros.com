<!-- copilot-docs/micro-threads/C1-04-menu-composition-publish.md -->
# Micro-thread C1-04 — Menu Composition & Publish (Menu Versioning)

**Epic:** C — Restaurant Core Services  
**Thread:** C1 — Catalog

---

## Goal (1 sentence)
Implement **menu composition and publish workflow** with immutable **Menu Versions** so POS and KDS always consume a stable snapshot.

---

## Scope — IN
- Menu composition APIs:
  - Create/update Menu
  - Add/update MenuSections
  - Add/remove MenuItems
- Menu validation rules:
  - Items must exist and be ACTIVE
  - Modifier constraints validated
- Publish workflow:
  - `POST /menus/:id/publish`
  - Creates immutable MenuVersion snapshot
- Read APIs:
  - Get draft menu
  - Get published menu by version
- RBAC enforcement (catalog:manage / catalog:view)
- Swagger documentation

## Scope — OUT
- No scheduling (happy hour / time-based menus)
- No channel-based menus
- No pricing (handled by pricing service)
- No audit events yet (hook later)

---

## Affected service/app
- `/services/catalog-service`

---

## Data model changes
- Add MenuVersion entity:
  - id
  - menuId
  - version
  - snapshot (JSON)
  - createdAt

---

## APIs / Events
### Menu
- `POST /menus`
- `PATCH /menus/:id`
- `GET /menus/:id`
- `POST /menus/:id/publish`

### Read
- `GET /menus/:id/versions/:version`

---

## Security & RBAC
- Auth required for all endpoints
- `catalog:manage` required for publish
- Published menus are read-only

---

## Audit requirements
- No audit events yet
- Structure code to emit audit on publish later

---

## Observability
- Publish events logged (info)
- Validation failures logged (warn)
- Errors logged with correlationId

---

## Acceptance criteria (checkbox)
- [ ] Draft menus can be composed and edited
- [ ] Publish creates immutable version
- [ ] Published version cannot be modified
- [ ] POS/KDS can fetch a specific version
- [ ] Unit + E2E tests cover publish flow

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- Validation logic
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/catalog-service/src/catalog/controllers/menu.controller.ts`
- `/services/catalog-service/src/catalog/services/menu.service.ts`
- `/services/catalog-service/src/catalog/dto/menu.dto.ts`
- `/services/catalog-service/prisma/schema.prisma`
- `/services/catalog-service/prisma/migrations/**`
- `/services/catalog-service/test/menu.e2e-spec.ts`
- `/services/catalog-service/README.md`

---

## Notes for Copilot
- Treat MenuVersion as immutable
- Snapshot must include translations
- Optimize read path for POS
- This is critical for operational stability
