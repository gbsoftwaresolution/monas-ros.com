<!-- copilot-docs/micro-threads/B0-04-auth-module-skeleton-jwt.md -->
# Micro-thread B0-04 — Auth Module Skeleton (JWT Verification + Request Context)

**Epic:** B — MVP Kernel  
**Thread:** B0 — Service Template (Baseline)

---

## Goal (1 sentence)
Add a **minimal authentication skeleton** to the service template that verifies **JWTs**, enriches **request context**, and prepares for RBAC enforcement without introducing business logic.

---

## Scope — IN
- Auth module skeleton in `/services/_template`
- JWT verification (signature + expiry) using environment-provided public key/secret
- Request context enrichment:
  - userId
  - tenantId
  - outletIds (when present)
- Auth guard that:
  - validates token presence/format
  - rejects invalid/expired tokens
- Ability to mark routes as:
  - public
  - authenticated (default)
- Integration with:
  - structured logging (attach user/context IDs)
  - tracing context (attributes only)

## Scope — OUT
- No login endpoint
- No password handling
- No role/permission checks (comes in B1)
- No token issuance or refresh
- No external IdP integration

---

## Affected service/app
- `/services/_template`

---

## Data model changes
- None

---

## APIs / Events
- None (infrastructure only)

---

## Security & RBAC
- JWT verification must:
  - Fail closed (deny on error)
  - Use constant-time comparisons where applicable
- Missing or invalid tokens must return standardized 401 error
- No user data persisted or cached

---

## Audit requirements
- Auth failures are logged (not audited)
- No audit events emitted

---

## Observability
- Auth failures logged with correlationId (no token contents)
- Trace attributes added:
  - auth.userId
  - auth.tenantId
  - auth.outletCount (if present)

---

## Acceptance criteria (checkbox)
- [ ] Requests without token to protected routes return 401
- [ ] Requests with invalid/expired token return 401
- [ ] Valid token populates request context correctly
- [ ] Public routes bypass auth guard
- [ ] No business logic or RBAC checks exist yet

---

## Deliverables
- Full file replacements with file path headers
- Updated service template only
- README section explaining auth skeleton usage
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/_template/src/auth/auth.module.ts`
- `/services/_template/src/auth/auth.guard.ts`
- `/services/_template/src/auth/public.decorator.ts`
- `/services/_template/src/auth/jwt.service.ts`
- `/services/_template/src/common/request-context.ts`
- `/services/_template/src/main.ts`
- `/services/_template/README.md`

---

## Notes for Copilot
- Keep JWT logic minimal and explicit
- Support HS256 or RS256 via config
- Do NOT introduce role/permission logic
- Treat this strictly as infrastructure
