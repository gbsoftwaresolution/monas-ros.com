<!-- copilot-docs/thread-map-mvp.md -->
# MVP Thread Map (Epics → Threads → Micro-threads)

This is the **execution roadmap**. We complete threads in order. Each micro-thread must use:
- `copilot-docs/micro-thread-template.md`
- and must satisfy `copilot-docs/definition-of-done.md`

---

## Epic A — Repo Foundation (Week 1)
### Thread A1 — Monorepo + toolchain
- A1-01 pnpm workspace + root scripts
- A1-02 eslint/prettier/editorconfig/tsconfig base
- A1-03 commit hooks + conventional commits
- A1-04 docker compose: postgres + broker (for dev)
- A1-05 shared libs skeleton (`libs/contracts`, `libs/observability`, `libs/i18n`, `libs/ui`)

### Thread A2 — CI/CD baseline
- A2-01 CI: lint/test/build
- A2-02 container build + SBOM
- A2-03 environment config strategy (dev/stage/prod)
- A2-04 dependency scanning + secrets scanning

### Thread A3 — Observability baseline
- A3-01 structured logging standard
- A3-02 OpenTelemetry wiring (service template)
- A3-03 metrics endpoint standard
- A3-04 health/readiness checks standard

---

## Epic B — MVP Kernel (Weeks 1–2)
### Thread B1 — IAM (RBAC + auth)
- B1-01 data model + migrations
- B1-02 JWT auth (login, refresh if needed)
- B1-03 permission guard + scope enforcement
- B1-04 seed default roles + permissions
- B1-05 admin endpoints + tests

### Thread B2 — Tenancy
- B2-01 tenant/brand/outlet/legal entity models
- B2-02 outlet settings endpoints
- B2-03 RBAC integration + tests

### Thread B3 — Audit (immutable)
- B3-01 audit event model + hash chain
- B3-02 write endpoint (internal)
- B3-03 read endpoint (restricted)
- B3-04 middleware/interceptors to emit audit events

### Thread B4 — Contracts discipline
- B4-01 OpenAPI generation rules
- B4-02 AsyncAPI event catalog skeleton
- B4-03 contract validation in CI

### Thread B5 — Event bus + outbox (template)
- B5-01 outbox table pattern
- B5-02 publisher worker
- B5-03 consumer idempotency pattern
- B5-04 retry/DLQ policy

---

## Epic C — Restaurant Core (Weeks 3–6)
### Thread C1 — Catalog
- C1-01 items/modifiers/combos
- C1-02 menu tree + versions
- C1-03 publish workflow + MenuPublished event

### Thread C2 — Pricing
- C2-01 price books per outlet/channel
- C2-02 query price endpoint + cache strategy

### Thread C3 — Orders
- C3-01 order model + migrations
- C3-02 core endpoints (create/add/pay/send/complete)
- C3-03 idempotency keys + tests
- C3-04 events: placed/paid/sent/completed/refunded

### Thread C4 — Kitchen
- C4-01 stations model
- C4-02 tickets model + consume OrderSentToKitchen
- C4-03 KDS endpoints (list/start/bump/recall)

---

## Epic D — Money (Weeks 5–7)
### Thread D1 — Payments
- D1-01 payment intent model + endpoints
- D1-02 provider abstraction + mock provider
- D1-03 capture/refund flows + events

### Thread D2 — Invoicing & Tax
- D2-01 invoice model + numbering
- D2-02 VAT/GST baseline calculation
- D2-03 credit notes + daily Z report endpoint

### Thread D3 — Cash Control
- D3-01 shifts + drawer open/close
- D3-02 reconciliation + variance + audit

---

## Epic E — Apps (Weeks 3–8)
### Thread E1 — POS app
- E1-01 shell + i18n + RTL + auth
- E1-02 ordering UI (cart, modifiers)
- E1-03 payment UI (cash/card)
- E1-04 manager override flow
- E1-05 printing payload integration

### Thread E2 — KDS app
- E2-01 shell + station selector
- E2-02 ticket board + actions
- E2-03 timers + polling v1

### Thread E3 — Admin app
- E3-01 shell + i18n + auth
- E3-02 menu editor
- E3-03 pricing editor
- E3-04 basic reports + CSV export

---

## Epic Z — MVP Hardening (Weeks 7–10)
- Z-01 security pass (rate limits, validation, audit completeness)
- Z-02 performance pass (p95 targets for key endpoints)
- Z-03 runbooks + operational docs
- Z-04 MVP go/no-go checklist run

**Last updated:** 2025-12-25
