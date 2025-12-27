<!-- copilot-docs/micro-threads/A1-08-git-hooks-lint-staged-commit-msg.md -->
# Micro-thread A1-08 — Git Hooks (lint-staged + commit-msg)

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Add **git hooks** to enforce formatting and Conventional Commits locally using **Husky + lint-staged + commitlint**.

---

## Scope — IN
- Husky setup (repo-local)
- `pre-commit` hook running lint-staged
- `commit-msg` hook running commitlint
- Deterministic dependency pinning

## Scope — OUT
- No CI changes
- No additional lint/format rule tuning
- No per-app/service hook customization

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
- [ ] `pre-commit` runs `lint-staged`
- [ ] `commit-msg` runs commitlint
- [ ] Hooks install via `pnpm install` (prepare)
- [ ] `pnpm -w lint` and `pnpm -w format` still succeed

---

## Deliverables
- Full file replacements with file path header comment
- Commands to verify:
  - `pnpm install`
  - `pnpm -w lint`
  - `pnpm -w format`

