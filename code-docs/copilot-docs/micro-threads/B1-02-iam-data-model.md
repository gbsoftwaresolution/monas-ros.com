<!-- copilot-docs/micro-threads/B1-02-iam-data-model.md -->
# Micro-thread B1-02 — IAM Data Model (User / Role / Permission)

**Epic:** B — MVP Kernel  
**Thread:** B1 — IAM (RBAC + Auth)

---

## Goal (1 sentence)
Define the **core IAM data model** (users, roles, permissions, assignments) with **migrations**, establishing the foundation for RBAC across the platform.

---

## Scope — IN
- Define IAM entities:
  - User
  - Role
  - Permission
  - UserRole (assignment with scope)
  - RolePermission
- Prisma schema (or chosen ORM) for IAM
- Database migrations for IAM schema
- Enums/constants for permission keys
- Repository/data-access layer (minimal)
- Seed baseline permissions + roles (MVP set)

## Scope — OUT
- No login or password flows
- No SSO or external IdP
- No policy engine / ABAC
- No API endpoints yet (comes in B1-03)
- No cross-service data access

---

## Affected service/app
- `/services/iam-service`

---

## Data model changes
### Entities
- **User**
  - id
  - email
  - name
  - status (ACTIVE / DISABLED)
  - createdAt / updatedAt

- **Role**
  - id
  - name
  - scopeType (TENANT / OUTLET)
  - createdAt / updatedAt

- **Permission**
  - id
  - key (`order:create`, `order:refund`, etc.)
  - description

- **RolePermission**
  - roleId
  - permissionId

- **UserRole**
  - userId
  - roleId
  - scopeId (tenantId or outletId)

---

## APIs / Events
- None (data layer only)

---

## Security & RBAC
- Unique constraints prevent duplicate role/permission assignments
- Foreign keys enforced
- No cascade deletes that could remove auditability

---

## Audit requirements
- No audit events emitted in this thread
- Schema designed to support audit logging later

---

## Observability
- DB errors logged via structured logger
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly to empty database
- [ ] Schema enforces uniqueness and referential integrity
- [ ] Seed script creates MVP roles and permissions
- [ ] No API endpoints exist yet
- [ ] Tests validate basic create/read operations

---

## Deliverables
- Full file replacements with file path headers
- Prisma schema + migration files
- Seed script for baseline roles/permissions
- Basic repository tests
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - Apply migrations locally

---

## Files to be created / updated (expected)
- `/services/iam-service/prisma/schema.prisma`
- `/services/iam-service/prisma/migrations/**`
- `/services/iam-service/src/iam/repositories/*.ts`
- `/services/iam-service/src/iam/constants/permissions.ts`
- `/services/iam-service/src/iam/seeds/seed.ts`
- `/services/iam-service/README.md`

---

## Notes for Copilot
- Follow MVP role set from `copilot-docs/mvp-role-permissions.md`
- Keep schema simple and explicit
- Avoid premature abstractions
- This schema will be extended later, not replaced
