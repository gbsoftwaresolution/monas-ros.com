<!-- copilot-docs/micro-threads/B2-03-tenancy-crud-apis.md -->
# Micro-thread B2-03 — Tenancy CRUD APIs (Tenant / Brand / Outlet)

**Epic:** B — MVP Kernel  
**Thread:** B2 — Tenancy

---

## Goal (1 sentence)
Expose **secure, RBAC-protected CRUD APIs** for managing **Tenants, Brands, and Outlets**, enabling controlled setup of restaurant organizations.

---

## Scope — IN
- REST APIs for:
  - Tenant (create, get, list)
  - Brand (create, list)
  - Outlet (create, get, list, update settings)
- Input validation (DTOs)
- Pagination on list endpoints
- RBAC enforcement using IAM permissions
- Tenant/outlet scoping enforced from JWT context
- Swagger documentation

## Scope — OUT
- No delete endpoints (soft delete later)
- No bulk import
- No cross-service writes
- No audit events yet (comes in B3)

---

## Affected service/app
- `/services/tenant-service`

---

## Data model changes
- None (uses schema from B2-02)

---

## APIs / Events
### Tenant
- `POST /tenants`
- `GET /tenants`
- `GET /tenants/:id`

### Brand
- `POST /brands`
- `GET /brands`

### Outlet
- `POST /outlets`
- `GET /outlets`
- `GET /outlets/:id`
- `PATCH /outlets/:id/settings`

---

## Security & RBAC
- All endpoints require authentication
- Example permissions:
  - `tenant:create`
  - `tenant:view`
  - `brand:manage`
  - `outlet:manage`
- Scope enforcement:
  - Tenant-level roles manage brands/outlets
  - Outlet-level roles update outlet settings only

---

## Audit requirements
- No audit events emitted in this thread
- Structure code to allow audit hooks later

---

## Observability
- Write operations logged
- Errors logged with correlationId
- No sensitive data logged

---

## Acceptance criteria (checkbox)
- [ ] CRUD APIs work end-to-end
- [ ] RBAC denies unauthorized access
- [ ] Scope enforcement is correct
- [ ] Swagger docs are accurate
- [ ] Unit + E2E tests cover core flows

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- Permission guards reused from IAM
- Updated tests
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/tenant-service/src/tenancy/controllers/*.ts`
- `/services/tenant-service/src/tenancy/services/*.ts`
- `/services/tenant-service/src/tenancy/dto/*.ts`
- `/services/tenant-service/test/*.spec.ts`
- `/services/tenant-service/README.md`

---

## Notes for Copilot
- Keep controllers thin
- Enforce scope strictly using request context
- Reuse permission constants from IAM
- Follow standard error model
