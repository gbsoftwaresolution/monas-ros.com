<!-- copilot-docs/micro-threads/A1-09-docker-compose-dev.md -->
# Micro-thread A1-09 — Docker Compose (Dev)

**Epic:** A — Repo Foundation  
**Thread:** A1 — Monorepo + toolchain

---

## Goal (1 sentence)
Provide a **minimal dev docker-compose** for local development infrastructure (Postgres + optional broker placeholder).

---

## Scope — IN
- `infra/docker-compose.yml` for local dev
- Postgres service with persistent volume
- Optional broker placeholder service (profiled)

## Scope — OUT
- No service containers
- No migrations
- No CI changes
- No Kubernetes/Helm/Terraform

---

## Affected service/app
- Infrastructure (dev only)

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
- [ ] `infra/docker-compose.yml` exists
- [ ] Postgres can be started locally with `docker compose -f infra/docker-compose.yml up -d`
- [ ] Broker service is optional (profiled) and does not start by default

---

## Deliverables
- Full file replacements with file path headers
- Commands to verify:
  - `docker compose -f infra/docker-compose.yml config`
  - `docker compose -f infra/docker-compose.yml up -d`

