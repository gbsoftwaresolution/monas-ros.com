<!-- copilot-docs/micro-threads/B0-05-test-harness-e2e-pattern.md -->
# Micro-thread B0-05 — Test Harness & Minimal E2E Pattern

**Epic:** B — MVP Kernel  
**Thread:** B0 — Service Template (Baseline)

---

## Goal (1 sentence)
Establish a **mandatory testing baseline** for backend services with a **clear unit + minimal E2E testing pattern**, ensuring confidence before business logic is added.

---

## Scope — IN
- Jest configuration finalized for service template
- Unit test conventions:
  - service-level tests
  - utility tests
- Minimal E2E test pattern using NestJS testing utilities:
  - boot full app
  - hit real HTTP endpoints
- Test environment configuration:
  - isolated env variables
  - test database connection (or mocked DB for template)
- Example passing tests only (no domain logic)

## Scope — OUT
- No load testing
- No contract testing
- No mutation testing
- No frontend tests
- No business scenario tests

---

## Affected service/app
- `/services/_template`

---

## Data model changes
- None

---

## APIs / Events
- Uses:
  - `GET /healthz`
  - `GET /readyz`
  - (optional) `GET /metrics` if enabled

---

## Security & RBAC
- Tests must not rely on real secrets
- JWT verification can be bypassed or mocked safely for E2E tests
- No privileged tokens committed to repo

---

## Audit requirements
- No audit events in this thread

---

## Observability
- Tests should not emit excessive logs
- Logging level adjustable for test runs

---

## Acceptance criteria (checkbox)
- [ ] `pnpm -w test` runs unit tests successfully
- [ ] Minimal E2E test boots app and hits `/healthz`
- [ ] Test failures are clear and actionable
- [ ] No flaky or time-dependent tests
- [ ] Template is ready for service-specific tests later

---

## Deliverables
- Full file replacements with file path headers
- Updated service template only
- README section explaining test strategy
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/_template/jest.config.ts`
- `/services/_template/test/app.e2e-spec.ts`
- `/services/_template/test/setup.ts`
- `/services/_template/package.json` (test scripts if needed)
- `/services/_template/README.md`

---

## Notes for Copilot
- Follow NestJS testing best practices
- Keep E2E tests minimal and fast
- Avoid mocks that hide real wiring issues
- This pattern will be copied to all services
