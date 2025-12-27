# Monas Restaurant OS (MVP)

Monorepo for the Restaurant OS MVP.

## Requirements

- Node.js (recommended: Node 24)
- pnpm (via Corepack)

Enable Corepack once:

```bash
corepack enable
```

## Workspace commands

From repo root:

```bash
pnpm install
pnpm -w lint
pnpm -w typecheck
pnpm -w test
pnpm -w build
pnpm -w format
```

## Targeting subsets (pnpm filters)

```bash
pnpm -w lint:apps
pnpm -w lint:services
pnpm -w lint:libs

pnpm -w build:services
pnpm -w typecheck:apps
```

See:

```bash
pnpm -w ws:help
```

## Dev infrastructure (Docker Compose)

Dev-only Postgres (and optional broker placeholder) lives in:

- [infra/docker-compose.yml](infra/docker-compose.yml)

Commands:

```bash
docker compose -f infra/docker-compose.yml up -d

# Optional broker (not started by default)
docker compose -f infra/docker-compose.yml --profile broker up -d
```

## Repo structure

- `apps/` — Angular apps (`pos`, `kds`, `admin`)
- `services/` — backend services (NestJS)
- `libs/` — shared libraries (`contracts`, `observability`, `i18n`, `ui`)
- `infra/` — local dev infrastructure
- `code-docs/` — canonical execution docs (Copilot-driven)

## Commit rules

- Conventional Commits are enforced for PR titles (GitHub Action).
- Local hooks (Husky) run `lint-staged` on pre-commit and commitlint on commit-msg.
