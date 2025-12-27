<!-- copilot-docs/micro-threads/A2-01-ci-lint-test-build.md -->
# Micro-thread A2-01 — CI Pipeline (Lint / Test / Build)

**Epic:** A — Repo Foundation  
**Thread:** A2 — CI/CD Baseline

---

## Goal (1 sentence)
Introduce a **minimal, deterministic CI pipeline** that validates code quality by running **lint, typecheck, tests, and build** on every pull request.

---

## Scope — IN
- GitHub Actions workflow for CI
- Trigger on pull requests and pushes to `main`
- Jobs to run:
  - pnpm install
  - lint
  - typecheck
  - test
  - build
- Node + pnpm version pinning
- Fail-fast behavior

## Scope — OUT
- No deployment
- No container builds
- No environment secrets
- No caching optimizations (comes in A2-02)
- No security scanning (comes in A2-03)

---

## Affected service/app
- Repository infrastructure only

---

## Data model changes
- None

---

## APIs / Events
- None

---

## Security & RBAC
- Not applicable

---

## Audit requirements
- Not applicable

---

## Observability
- Not applicable

---

## Acceptance criteria (checkbox)
- [ ] CI runs automatically on PR creation/update
- [ ] CI fails if lint/typecheck/test/build fails
- [ ] pnpm version is pinned and consistent
- [ ] Workflow is readable and documented
- [ ] No secrets required for CI to pass

---

## Deliverables
- Full file replacements with file path headers
- Commands to verify locally:
  - `pnpm -w lint`
  - `pnpm -w typecheck`
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/.github/workflows/ci.yml`

---

## Notes for Copilot
- Use **GitHub Actions**
- Use **pnpm**, not npm/yarn
- Use `corepack enable` if needed
- Keep workflow minimal and deterministic
- Do NOT add caching yet
