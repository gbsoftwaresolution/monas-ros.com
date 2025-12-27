<!-- copilot-docs/micro-threads/A1-10-base-readme.md -->
# Micro-thread A1-10 — Base README (Repo Root)

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Add a minimal, accurate **root README** that explains how to work with the pnpm monorepo and run local dev infrastructure.

---

## Scope — IN
- Root `README.md` with:
  - workspace commands (lint/test/build/typecheck/format)
  - pnpm filter conventions
  - dev docker-compose usage
  - high-level repo structure

## Scope — OUT
- No architecture deep dives
- No app/service usage docs (not scaffolded yet)
- No CI changes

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
- [ ] Root README exists and matches the current repo state
- [ ] Commands in README are runnable (or clearly marked optional)

---

## Deliverables
- Full file replacements with file path header comment
- Commands to verify:
  - `pnpm -w lint`
  - `pnpm -w format`

