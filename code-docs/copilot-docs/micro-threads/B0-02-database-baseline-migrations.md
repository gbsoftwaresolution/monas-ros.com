<!-- copilot-docs/micro-threads/B0-02-database-baseline-migrations.md -->
# Micro-thread B0-02 — Database Baseline & Migrations Workflow

**Epic:** B — MVP Kernel  
**Thread:** B0 — Service Template (Baseline)

---

## Goal (1 sentence)
Establish a **standard database access layer and migrations workflow** for all backend services, ensuring schema ownership, safety, and repeatability from day one.

---

## Scope — IN
- Choose and document the ORM/data access tool (Prisma recommended)
- Add database configuration to `/services/_template`
- Define migrations workflow:
  - create
  - apply
  - rollback (where supported)
- Environment-based DB configuration
- Connection pooling defaults
- Local development setup compatibility (docker-compose Postgres)
- Basic health check for DB connectivity

## Scope — OUT
- No business entities
- No cross-service database access
- No shared schemas between services
- No performance tuning beyond safe defaults
- No production HA configuration

---

## Affected service/app
- `/services/_template`
- Shared documentation for all services

---

## Data model changes
- None (template only)

---

## APIs / Events
- None

---

## Security & RBAC
- DB credentials loaded via environment variables
- No credentials committed to repo
- Safe defaults for SSL disabled in local dev

---

## Audit requirements
- No audit events in this thread

---

## Observability
- DB connection errors logged via structured logger
- DB connectivity included in readiness check

---

## Acceptance criteria (checkbox)
- [ ] Service template can connect to local Postgres
- [ ] Migrations can be created and applied locally
- [ ] DB health is reflected in `/readyz`
- [ ] No database access outside the service boundary
- [ ] Clear docs for adding entities in future services

---

## Deliverables
- Full file replacements with file path headers
- Updated service template only
- README section explaining DB & migrations
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w typecheck`
  - Run local migration apply command

---

## Files to be created / updated (expected)
- `/services/_template/prisma/schema.prisma` (if Prisma)
- `/services/_template/src/database/database.module.ts`
- `/services/_template/src/database/database.service.ts`
- `/services/_template/README.md`
- `/services/_template/package.json` (deps + scripts)

---

## Notes for Copilot
- Prefer Prisma unless strong reason otherwise
- Keep configuration minimal and explicit
- Document conventions clearly; this will be copied everywhere
- Do NOT add domain models yet
