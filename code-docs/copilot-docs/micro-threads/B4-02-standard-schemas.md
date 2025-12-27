<!-- copilot-docs/micro-threads/B4-02-standard-schemas.md -->
# Micro-thread B4-02 — Standard Error & Pagination Schemas (Shared)

**Epic:** B — MVP Kernel  
**Thread:** B4 — Contracts Discipline

---

## Goal (1 sentence)
Define **shared, reusable OpenAPI schemas** for errors and pagination so all services expose **consistent API responses**.

---

## Scope — IN
- Standard error schema aligned with backend error model
- Standard pagination schemas:
  - offset-based pagination
  - cursor-based pagination (optional, documented)
- Common headers:
  - correlationId
  - requestId
- Centralized schema definitions under `libs/contracts/common`
- Documentation on how services must reference shared schemas

## Scope — OUT
- No service-specific schemas
- No frontend code changes
- No runtime/backend code changes

---

## Affected service/app
- `/libs/contracts`
- All backend services (OpenAPI specs only)

---

## Data model changes
- None

---

## APIs / Events
- OpenAPI schemas only

---

## Security & RBAC
- Error schema must not expose internal details
- Pagination metadata must not leak sensitive counts if restricted

---

## Audit requirements
- Contract changes reviewed via PR
- No runtime audit events

---

## Observability
- Error schema fields align with logging fields (correlationId)

---

## Acceptance criteria (checkbox)
- [ ] Shared schemas exist under `libs/contracts/common`
- [ ] Services reference shared schemas via `$ref`
- [ ] No duplicated error/pagination schemas across services
- [ ] Schemas validate under OpenAPI 3.1

---

## Deliverables
- Full file replacements with file path headers
- Shared schema files
- README updates explaining usage
- Commands to verify:
  - Contract validation script passes

---

## Files to be created / updated (expected)
- `/libs/contracts/common/error.yaml`
- `/libs/contracts/common/pagination.yaml`
- `/libs/contracts/common/headers.yaml`
- `/libs/contracts/README.md`

---

## Notes for Copilot
- Keep schemas minimal and extensible
- Align fields with backend error response
- Prefer composition over duplication
