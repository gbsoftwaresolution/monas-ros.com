<!-- copilot-docs/micro-threads/A1-05-folder-skeletons-shared-libs.md -->
# Micro-thread A1-05 — Folder Skeletons & Shared Lib Placeholders

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Create the **canonical folder skeleton** for apps, services, libs, infra, and shared libraries so the monorepo structure is locked before any code generation begins.

---

## Scope — IN
- Create empty folder structure per `copilot-docs/repo-structure.md`
- Add placeholder files (`.gitkeep` or README) so folders are tracked
- Initialize shared library placeholders:
  - `libs/contracts`
  - `libs/observability`
  - `libs/i18n`
  - `libs/ui`
- No implementation code yet

## Scope — OUT
- No Angular apps
- No NestJS services
- No TypeScript source files
- No configs beyond placeholders
- No CI, Docker, or deployment logic

---

## Affected service/app
- Monorepo structure only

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
- [ ] Folder structure exactly matches `copilot-docs/repo-structure.md`
- [ ] All empty folders are tracked by git
- [ ] Shared libs directories exist with placeholder files
- [ ] No executable application or service code exists yet
- [ ] Repo is ready for first real code in next threads

---

## Deliverables
- Full file replacements with file path headers
- New folders and placeholder files only
- Commands to verify:
  - `git status` shows folders tracked
  - `pnpm -w lint` still passes (no code)

---

## Files / folders to be created (expected)
- `/apps/pos/.gitkeep`
- `/apps/kds/.gitkeep`
- `/apps/admin/.gitkeep`
- `/services/iam-service/.gitkeep`
- `/services/tenant-service/.gitkeep`
- `/services/audit-service/.gitkeep`
- `/services/catalog-service/.gitkeep`
- `/services/pricing-service/.gitkeep`
- `/services/order-service/.gitkeep`
- `/services/kitchen-service/.gitkeep`
- `/services/payment-service/.gitkeep`
- `/services/invoicing-tax-service/.gitkeep`
- `/services/inventory-service/.gitkeep`
- `/libs/contracts/.gitkeep`
- `/libs/observability/.gitkeep`
- `/libs/i18n/.gitkeep`
- `/libs/ui/.gitkeep`
- `/infra/.gitkeep`

---

## Notes for Copilot
- Follow folder names exactly as listed
- Use `.gitkeep` or minimal README files
- Do NOT introduce any code or configuration files
- This thread locks the repo shape permanently
