<!-- copilot-docs/micro-threads/A1-01-pnpm-workspace-root.md -->
# Micro-thread A1-01 — pnpm Workspace & Root Scripts

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Initialize a **pnpm workspace monorepo** with strict, production-ready **root scripts** and workspace boundaries.

---

## Scope — IN
- pnpm workspace configuration
- Root `package.json` with standardized scripts
- Workspace-level TypeScript tooling alignment (no app/service code yet)
- Folder creation for apps, services, libs, infra, copilot-docs

## Scope — OUT
- No Angular apps
- No NestJS services
- No CI pipelines
- No Docker images
- No business logic of any kind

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
- [ ] `pnpm install` succeeds at repo root
- [ ] `pnpm -w lint`, `pnpm -w test`, `pnpm -w build`, `pnpm -w typecheck` exist (even if no-op)
- [ ] Workspace packages are discoverable by pnpm
- [ ] Folder structure matches `copilot-docs/repo-structure.md`
- [ ] No application or service code exists yet

---

## Deliverables
- Full file replacements with file path headers
- New files only (no partial snippets)
- Commands to verify:
  - `pnpm install`
  - `pnpm -w lint`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/pnpm-workspace.yaml`
- `/package.json`
- `/.editorconfig`
- `/.gitignore`
- `/apps/.gitkeep`
- `/services/.gitkeep`
- `/libs/.gitkeep`
- `/infra/.gitkeep`
- `/copilot-docs/.gitkeep`

---

## Notes for Copilot
- Use **pnpm**, not npm or yarn
- Scripts may be placeholders but must be valid
- Use strict, future-proof defaults
- Do NOT add any framework-specific config yet
