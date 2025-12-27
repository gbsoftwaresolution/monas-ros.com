<!-- copilot-docs/micro-threads/B0-03-standard-error-model.md -->
# Micro-thread B0-03 — Standard Error Model & Exception Filter

**Epic:** B — MVP Kernel  
**Thread:** B0 — Service Template (Baseline)

---

## Goal (1 sentence)
Define and enforce a **single, consistent error model** across all backend services using a **global exception filter** to ensure safe, predictable API errors.

---

## Scope — IN
- Standard API error response schema (JSON)
- Global NestJS exception filter
- Mapping for:
  - Validation errors
  - Authentication/authorization errors (generic, no logic yet)
  - Not found
  - Conflict
  - Internal server errors
- Environment-aware behavior:
  - Detailed errors in dev
  - Sanitized errors in prod
- Error logging using structured logger

## Scope — OUT
- No domain-specific error codes
- No localization of error messages
- No client-side error handling
- No retry logic
- No business exceptions

---

## Affected service/app
- `/services/_template`

---

## Data model changes
- None

---

## APIs / Events
- Applies to all HTTP APIs via global filter

---

## Security & RBAC
- Error responses must:
  - Never expose stack traces in production
  - Never expose internal implementation details
  - Avoid leaking identifiers or secrets

---

## Audit requirements
- Errors are logged but do NOT emit audit events

---

## Observability
- All errors logged with:
  - level=error
  - correlationId
  - request metadata (method, path, status)
- No PII in logs

---

## Acceptance criteria (checkbox)
- [ ] All unhandled exceptions return standardized JSON error
- [ ] Validation errors return clear, structured responses
- [ ] Production mode hides stack traces
- [ ] Errors are logged exactly once per request
- [ ] Swagger/OpenAPI reflects error schema

---

## Deliverables
- Full file replacements with file path headers
- Updated service template only
- README section explaining error model
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/_template/src/common/errors/error.types.ts`
- `/services/_template/src/common/errors/error.response.ts`
- `/services/_template/src/common/filters/http-exception.filter.ts`
- `/services/_template/src/main.ts`
- `/services/_template/README.md`

---

## Notes for Copilot
- Keep error schema minimal and stable
- Use HTTP status codes correctly
- Treat error shape as an API contract
- This model will be reused by all services
