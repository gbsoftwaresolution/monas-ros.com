<!-- copilot-docs/copilot-starter-prompts.md -->
# Copilot Starter Prompts (Micro-thread Driven)

Use these starter prompts with VS Code GitHub Copilot Chat (GPT‑5.2).

## Global authoring rules
- Output **full file replacements** only.
- Every file must start with a **path header comment**, e.g. `// apps/pos/src/...`.
- Follow MVP scope: `copilot-docs/mvp-scope-locked.md`.
- Follow DoD: `copilot-docs/definition-of-done.md`.

---

## Micro-thread protocol
Use the template in: `copilot-docs/micro-thread-template.md`

---

## Foundational prompts
### Create pnpm monorepo skeleton
Create a pnpm workspace monorepo with folders:
- apps/pos, apps/kds, apps/admin (Angular 20.2.0 + Bootstrap)
- services/* (NestJS services)
- libs/contracts, libs/observability, libs/i18n, libs/ui
Add root configs: ESLint, Prettier, EditorConfig, TypeScript strict configs.
Provide root package.json scripts: lint, test, build, format, typecheck.
Output full file replacements with file path headers.

### Create NestJS service template
Create a NestJS template with:
- env validation
- structured logging
- Swagger OpenAPI
- health endpoint `/healthz`
- Jest unit tests
- DB migrations support
Output full file replacements.

### Create Angular 20 app shell (Arabic-first RTL + EN)
Create Angular 20.2.0 app shell using Bootstrap with:
- Arabic-first RTL + English i18n
- language toggle
- app layout + /login + /home routes
Output full file replacements + unit tests.

---

## Guardrail prompt (use when Copilot drifts)
Do NOT:
- add non-MVP scope features (aggregators, loyalty, procurement, QR, kiosk, full offline-first)
- share databases between services
- skip migrations or tests
Only implement what the micro-thread specifies.
