<!-- copilot-docs/micro-threads/A1-06-shared-libs-skeleton.md -->
# Micro-thread A1-06 — Shared Libs Skeleton (contracts/observability/i18n/ui)

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Create the **canonical internal structure** for shared libraries so contracts, observability, i18n, and UI assets have a locked home before any service/app implementation begins.

---

## Scope — IN
- Create canonical internal folder layouts inside:
  - `libs/contracts`
  - `libs/observability`
  - `libs/i18n`
  - `libs/ui`
- Add minimal `README.md` files explaining intent and boundaries
- Add placeholder files (`.gitkeep` / empty JSON) so folders are tracked

## Scope — OUT
- No TypeScript source code
- No OpenAPI/AsyncAPI authoring yet
- No observability implementation
- No Bootstrap theming implementation
- No tooling changes (ESLint/Prettier/CI)

---

## Affected service/app
- Shared libs folder structure only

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
- [ ] Internal folder structure exists for all shared libs per `repo-structure.md`
- [ ] All folders are tracked by git (placeholders exist)
- [ ] No executable application/service code exists
- [ ] `pnpm -w lint` and `pnpm -w format` still succeed

---

## Deliverables
- Full file replacements with file path header comment
- New folders and placeholder files only
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w format`

