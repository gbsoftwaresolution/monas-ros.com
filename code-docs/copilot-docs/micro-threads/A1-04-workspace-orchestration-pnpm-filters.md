<!-- copilot-docs/micro-threads/A1-04-workspace-orchestration-pnpm-filters.md -->
# Micro-thread A1-04 — Workspace Orchestration & pnpm Filters

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Define **how the monorepo is built, tested, and linted as a system** using **pnpm workspace filters**, enabling scalable execution as apps and services grow.

---

## Scope — IN
- Workspace-wide command orchestration using pnpm filters
- Standardized scripts for:
  - lint
  - test
  - build
  - typecheck
- Clear conventions for:
  - running all packages
  - running only apps
  - running only services
- Documentation comments explaining usage

## Scope — OUT
- No CI pipelines (comes in A2)
- No app- or service-specific scripts yet
- No Docker or deployment logic
- No changes to ESLint/Prettier rules

---

## Affected service/app
- Monorepo root only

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
- [ ] `pnpm -w lint` executes across all workspaces without error
- [ ] `pnpm -w test` executes (even if no-op)
- [ ] `pnpm -w build` executes (even if no-op)
- [ ] `pnpm -w typecheck` executes successfully
- [ ] Commands can target subsets using pnpm filters (apps vs services)

---

## Deliverables
- Full file replacements with file path headers
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w test`
  - `pnpm -w build`
  - `pnpm -w typecheck`

---

## Files to be created / updated (expected)
- `/package.json` (scripts updated to use pnpm filters)
- Optional documentation comments in root README

---

## Notes for Copilot
- Use **pnpm recursive / filter syntax**, not npm workspaces
- Scripts must be readable and predictable
- Assume many future packages; avoid hard-coding names
- Do NOT introduce CI or caching here
