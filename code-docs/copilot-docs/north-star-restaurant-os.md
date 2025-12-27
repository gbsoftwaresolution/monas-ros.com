<!-- copilot-docs/north-star-restaurant-os.md -->
# Restaurant OS North Star (Universal Source of Truth)

**Project:** GCC + India Restaurant Operating System (Restaurant OS)  
**Status:** Canonical — do not deviate without a formal change record  
**Purpose:** This document is the single **universal source of truth** for scope, principles, architecture, execution method (threads/micro-threads), and “enterprise-grade” quality gates.

---

## 1) Mission
Build a **world-class, enterprise-grade Restaurant OS** that runs restaurant operations end-to-end with:
- **GCC-first** (Arabic-first RTL, delivery-first realities, VAT + KSA ZATCA readiness)
- **India-ready** (GST, high throughput, offline tolerance)
- **Modular, API-first, event-driven** architecture
- **Operational excellence**: reliability, security, auditability, observability, and maintainability

---

## 2) Non-Negotiable Principles
These are constraints, not preferences.

### 2.1 Product principles
1. **Restaurants must operate under pressure** (lunch rush, device failures, network issues).
2. **Money correctness** over feature count (payments, invoices, refunds, tax totals).
3. **Auditability by default** (sensitive actions must be traceable and tamper-evident).
4. **Arabic-first UX** with professional RTL (not a “toggle bolt-on”), plus English.
5. **Multi-entity is inevitable** (tenant → brand → outlet), even if MVP starts small.

### 2.2 Engineering principles
1. **No shared databases between services** (service owns its data).
2. **Outbox + idempotency** for reliability and safe retries.
3. **Contracts are code** (OpenAPI/AsyncAPI versioned, validated in CI).
4. **Observability is part of the definition of done** (logs, traces, metrics).
5. **No “throwaway MVP”** — MVP is the first slice of the real system.

---

## 3) Stack & Defaults (Locked)
- **Monorepo:** pnpm workspaces
- **Frontend:** Angular **20.2.0** + Bootstrap, Arabic-first RTL + English i18n
- **Backend:** NestJS + TypeScript, microservices (domain services)
- **Contracts:** OpenAPI (HTTP), AsyncAPI (events)
- **Quality:** Tests, migrations, security gates, audit coverage required

---

## 4) Canonical Domain Architecture (Target)
### 4.1 Experience apps
- POS (tablet/terminal)
- KDS (kitchen screens)
- Admin (config + basic reports)
- Guest/QR, Kiosk, Waiter app (post-MVP)

### 4.2 Core services (target platform)
- IAM (RBAC + device auth)
- Tenancy (tenant/brand/outlet/legal entity)
- Audit (immutable event log)
- Catalog (items/modifiers/menus)
- Pricing (price books)
- Availability (manual 86’ing; stock gating later)
- Orders (OMS-lite)
- Kitchen (KDS orchestration)
- Payments (cash + provider abstraction)
- Invoicing/Tax (VAT/GST baseline; ZATCA deep later)
- Inventory (post-MVP), Integrations hub (post-MVP), Analytics (post-MVP)

---

## 5) MVP Scope (LOCKED CONTRACT)
See: `copilot-docs/mvp-scope-locked.md`

---

## 6) Thread System (How We Execute Without Drift)
See: `copilot-docs/thread-map-mvp.md` and `copilot-docs/micro-thread-template.md`

---

## 7) Enterprise-Grade Quality Gates (Definition of Done)
See: `copilot-docs/definition-of-done.md`

---

## 8) Decision Log
Append-only: `copilot-docs/decision-log.md`

---

**Last updated:** 2025-12-25
