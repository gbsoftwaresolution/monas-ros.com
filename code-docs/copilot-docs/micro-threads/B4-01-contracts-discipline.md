<!-- copilot-docs/micro-threads/B4-01-contracts-discipline.md -->
# Micro-thread B4-01 — Contracts Discipline (OpenAPI First)

**Epic:** B — MVP Kernel  
**Thread:** B4 — Contracts Discipline

---

## Goal (1 sentence)
Establish **OpenAPI-first contracts discipline** so all services expose **stable, versioned APIs** and prevent breaking changes across teams and apps.

---

## Scope — IN
- Introduce `libs/contracts` package
- Define OpenAPI folder structure per service
- Shared schemas:
  - Standard error response
  - Pagination
  - Common headers (correlationId, auth)
- Contract validation tooling (lint + validate)
- CI hook to validate OpenAPI specs
- Documentation rules for versioning

## Scope — OUT
- No client SDK generation yet
- No AsyncAPI implementation yet (comes later)
- No frontend code changes
- No business logic changes

---

## Affected service/app
- `/libs/contracts`
- All backend services (contract files only)

---

## Data model changes
- None

---

## APIs / Events
- OpenAPI specifications only (no runtime changes)

---

## Security & RBAC
- Contracts must document:
  - Authentication requirements
  - Required permissions per endpoint
- No secrets in specs

---

## Audit requirements
- Contract changes must be reviewable in PRs
- No runtime audit events

---

## Observability
- Error schemas aligned with logging/error model

---

## Acceptance criteria (checkbox)
- [ ] `libs/contracts` exists with clear structure
- [ ] Each service has an OpenAPI folder
- [ ] Shared schemas are reused across specs
- [ ] CI fails on invalid or breaking contract changes
- [ ] Versioning rules documented and enforced

---

## Deliverables
- Full file replacements with file path headers
- New contracts library
- Validation scripts
- CI update
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/libs/contracts/package.json`
- `/libs/contracts/README.md`
- `/libs/contracts/common/error.yaml`
- `/libs/contracts/common/pagination.yaml`
- `/libs/contracts/scripts/validate-contracts.ts`
- `/services/*/openapi/*.yaml`
- `/.github/workflows/ci.yml`

---

## Notes for Copilot
- OpenAPI 3.1 preferred
- Keep specs minimal but complete
- Treat contracts as public APIs
- Breaking changes require version bump
