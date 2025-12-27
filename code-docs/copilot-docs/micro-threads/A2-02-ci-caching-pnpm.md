<!-- copilot-docs/micro-threads/A2-02-ci-caching-pnpm.md -->
# Micro-thread A2-02 — CI Caching (pnpm Store)

**Epic:** A — Repo Foundation  
**Thread:** A2 — CI/CD Baseline

---

## Goal (1 sentence)
Add **safe, deterministic CI caching** for **pnpm** to significantly speed up builds without risking cache poisoning or non-reproducible results.

---

## Scope — IN
- pnpm store caching in GitHub Actions
- Node and pnpm version alignment with local dev
- Cache keys scoped by:
  - OS
  - Node version
  - pnpm lockfile hash
- Documentation comments inside workflow

## Scope — OUT
- No Docker layer caching
- No build artifact caching
- No dependency pruning tricks
- No custom cache servers
- No security scanning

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
- [ ] CI runtime is measurably faster after first run
- [ ] Cache invalidates automatically when `pnpm-lock.yaml` changes
- [ ] CI produces identical results with and without cache
- [ ] Cache configuration is readable and maintainable
- [ ] No secrets required for caching

---

## Deliverables
- Full file replacements with file path headers
- Updated CI workflow only
- Commands to verify locally:
  - `pnpm -w install`
  - `pnpm -w lint`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/.github/workflows/ci.yml`

---

## Notes for Copilot
- Use official GitHub Actions cache
- Cache pnpm store, not node_modules
- Prefer explicit cache paths
- Do NOT over-optimize or add complexity
