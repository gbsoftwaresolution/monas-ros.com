<!-- copilot-docs/micro-threads/A1-02-root-typescript-config.md -->
# Micro-thread A1-02 — Root TypeScript Config (Strict) + References

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Establish a **strict, enterprise-grade TypeScript configuration** at the monorepo root with **project references** that all apps and services must inherit.

---

## Scope — IN
- Root `tsconfig.base.json` with strict TypeScript rules
- Root `tsconfig.json` using project references
- Clear separation between base config and per-package configs
- Future-proof settings for Angular and NestJS

## Scope — OUT
- No Angular app configs
- No NestJS service configs
- No build tooling (webpack/vite)
- No path aliases for business domains yet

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
- [ ] `tsc -b` runs successfully at repo root (no projects yet)
- [ ] Strict flags enabled (`strict`, `noImplicitAny`, `strictNullChecks`, etc.)
- [ ] Configuration is compatible with both Angular 20 and NestJS
- [ ] No framework-specific overrides are present
- [ ] Future packages can extend the base config cleanly

---

## Deliverables
- Full file replacements with file path headers
- Commands to verify:
  - `pnpm -w typecheck`
  - `tsc -b`

---

## Files to be created / updated (expected)
- `/tsconfig.base.json`
- `/tsconfig.json`

---

## Notes for Copilot
- Use **TypeScript latest stable** compatible with Angular 20
- Favor correctness over convenience
- Enable flags that prevent silent runtime errors
- Do NOT add `paths` aliases yet (reserved for later thread)
