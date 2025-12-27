<!-- copilot-docs/micro-threads/B1-03-iam-crud-apis.md -->
# Micro-thread B1-03 — IAM CRUD APIs (Users / Roles / Permissions)

**Epic:** B — MVP Kernel  
**Thread:** B1 — IAM (RBAC + Auth)

---

## Goal (1 sentence)
Expose **secure, RBAC-protected CRUD APIs** for IAM entities (users, roles, permissions, assignments) to enable real administration without authentication flows yet.

---

## Scope — IN
- REST APIs for:
  - Users (create, list, update, disable)
  - Roles (create, list)
  - Permissions (list only; no mutation)
  - Role ↔ Permission assignment
  - User ↔ Role assignment with scope
- Input validation (DTOs)
- Pagination for list endpoints
- RBAC enforcement using:
  - Auth skeleton (B0-04)
  - Permission guard (basic)
- Swagger documentation for all endpoints

## Scope — OUT
- No login or token issuance
- No password reset flows
- No self-service user profile APIs
- No advanced search/filtering
- No audit events yet (comes in B3)

---

## Affected service/app
- `/services/iam-service`

---

## Data model changes
- None (uses schema from B1-02)

---

## APIs / Events
### Users
- `POST /users`
- `GET /users`
- `PATCH /users/:id`
- `POST /users/:id/disable`

### Roles & Permissions
- `GET /roles`
- `POST /roles`
- `GET /permissions`
- `POST /roles/:id/permissions`

### Assignments
- `POST /users/:id/roles`

---

## Security & RBAC
- All endpoints require authentication
- Required permissions (examples):
  - `user:manage`
  - `role:manage`
- Tenant/Outlet scope enforced on assignments
- Proper 401 / 403 responses using standard error model

---

## Audit requirements
- No audit events emitted yet
- Code structured to add audit hooks later

---

## Observability
- All write operations logged (info level)
- Errors logged via standard error filter
- CorrelationId present in logs

---

## Acceptance criteria (checkbox)
- [ ] CRUD APIs work end-to-end with seeded data
- [ ] RBAC denies unauthorized access correctly
- [ ] Pagination works on list endpoints
- [ ] Swagger UI accurately documents APIs
- [ ] Unit + E2E tests cover happy path and auth failures

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs, guards
- Updated tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/iam-service/src/iam/controllers/*.ts`
- `/services/iam-service/src/iam/services/*.ts`
- `/services/iam-service/src/iam/dto/*.ts`
- `/services/iam-service/src/iam/guards/permission.guard.ts`
- `/services/iam-service/test/*.spec.ts`
- `/services/iam-service/README.md`

---

## Notes for Copilot
- Keep controllers thin; logic in services
- Reuse permission constants from B1-02
- Do NOT implement login/token issuance
- Follow error model strictly
