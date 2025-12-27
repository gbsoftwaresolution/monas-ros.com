<!-- copilot-docs/micro-threads/C1-03-catalog-crud-apis.md -->
# Micro-thread C1-03 — Catalog CRUD APIs (Items, Modifiers, Combos)

**Epic:** C — Restaurant Core Services  
**Thread:** C1 — Catalog

---

## Goal (1 sentence)
Expose **RBAC-protected CRUD APIs** for catalog primitives—**Items, Modifier Groups, Modifiers, and Combos**—so menus can be composed safely.

---

## Scope — IN
- REST APIs for:
  - Items (create, get, list, update, archive)
  - Modifier Groups (create, get, list, update)
  - Modifiers (create, get, list, update)
  - Combos (create, get, list, update)
- Input validation (DTOs)
- Pagination for list endpoints
- RBAC enforcement (catalog:manage, catalog:view)
- Tenant/outlet scoping from JWT context
- Swagger documentation

## Scope — OUT
- No menu publish/versioning yet (comes in C1-04)
- No pricing fields
- No availability schedules
- No inventory linkage
- No audit events yet (comes in B3 hooks later)

---

## Affected service/app
- `/services/catalog-service`

---

## Data model changes
- None (uses schema from C1-02)

---

## APIs / Events
### Items
- `POST /items`
- `GET /items`
- `GET /items/:id`
- `PATCH /items/:id`
- `POST /items/:id/archive`

### Modifier Groups & Modifiers
- `POST /modifier-groups`
- `GET /modifier-groups`
- `PATCH /modifier-groups/:id`
- `POST /modifiers`
- `GET /modifiers`
- `PATCH /modifiers/:id`

### Combos
- `POST /combos`
- `GET /combos`
- `PATCH /combos/:id`

---

## Security & RBAC
- Authentication required for all endpoints
- Permissions:
  - `catalog:manage` for write
  - `catalog:view` for read
- Scope enforcement ensures tenant isolation

---

## Audit requirements
- No audit events in this thread
- Code structured to add audit hooks later

---

## Observability
- Write operations logged (info)
- Errors logged with correlationId
- No sensitive data logged

---

## Acceptance criteria (checkbox)
- [ ] CRUD APIs work end-to-end
- [ ] RBAC denies unauthorized access
- [ ] Pagination works on list endpoints
- [ ] Swagger docs are accurate
- [ ] Unit + E2E tests cover core flows

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- RBAC guards reused from IAM
- Updated tests
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/catalog-service/src/catalog/controllers/*.ts`
- `/services/catalog-service/src/catalog/services/*.ts`
- `/services/catalog-service/src/catalog/dto/*.ts`
- `/services/catalog-service/test/*.spec.ts`
- `/services/catalog-service/README.md`

---

## Notes for Copilot
- Keep controllers thin; logic in services
- Validate modifier constraints (min/max)
- Do NOT add pricing logic
- Follow standard error model strictly
