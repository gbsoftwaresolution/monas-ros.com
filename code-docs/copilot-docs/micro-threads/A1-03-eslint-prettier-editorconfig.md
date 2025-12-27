<!-- copilot-docs/micro-threads/A1-03-eslint-prettier-editorconfig.md -->
# Micro-thread A1-03 — ESLint + Prettier + EditorConfig (Monorepo-wide)

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Set up **consistent, strict linting and formatting** across the entire monorepo to enforce code quality for **Angular 20 + NestJS** from day one.

---

## Scope — IN
- ESLint configuration for:
  - TypeScript (base)
  - Angular apps (future-ready)
  - NestJS services (future-ready)
- Prettier configuration (single source)
- EditorConfig for IDE consistency
- Root scripts to run lint/format
- No-op compatibility until apps/services exist

## Scope — OUT
- No framework-specific rule tuning beyond safe defaults
- No per-app overrides yet
- No CI integration yet (comes in A2)
- No code changes in apps/services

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
- [ ] `pnpm -w lint` runs successfully (no projects yet)
- [ ] `pnpm -w format` runs successfully
- [ ] ESLint supports TypeScript project references
- [ ] Config works for both Angular and NestJS when added later
- [ ] Formatting is deterministic across IDEs

---

## Deliverables
- Full file replacements with file path headers
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w format`

---

## Files to be created / updated (expected)
- `/.eslintrc.cjs`
- `/.eslintignore`
- `/.prettierrc`
- `/.prettierignore`
- `/.editorconfig`
- `/package.json` (scripts only, if needed)

---

## Notes for Copilot
- Use **ESLint Flat Config or classic config** (choose one, document choice)
- Configure ESLint to handle future Angular/NestJS without breaking
- Prefer clarity over aggressive rules
- Do NOT add Husky hooks yet (comes later thread)
