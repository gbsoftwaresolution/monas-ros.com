<!-- copilot-docs/micro-threads/A1-07-conventional-commits-pr-title.md -->
# Micro-thread A1-07 — Conventional Commits Config + PR Title Rules

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Establish **Conventional Commits** rules for commit messages and pull request titles so changes are consistently labeled and ready for automated release tooling later.

---

## Scope — IN
- Add commit message lint configuration (Conventional Commits)
- Add PR title rule check (Conventional Commits)
- Add minimal docs/guidance (in config only)

## Scope — OUT
- No git hooks (husky/lint-staged) yet (comes in A1-08)
- No release automation
- No CI caching optimizations

---

## Affected service/app
- Repo root only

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
- [ ] Commitlint config exists at repo root
- [ ] GitHub PRs are validated for Conventional Commit-style titles
- [ ] No secrets are required
- [ ] `pnpm -w lint` and `pnpm -w format` still succeed

---

## Deliverables
- Full file replacements with file path headers
- Commands to verify locally:
  - `pnpm -w lint`
  - `pnpm -w format`

