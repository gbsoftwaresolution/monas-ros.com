<!-- copilot-docs/micro-threads/B3-02-audit-data-model-hash-chain.md -->
# Micro-thread B3-02 — Audit Data Model (Immutable Events + Hash Chain)

**Epic:** B — MVP Kernel  
**Thread:** B3 — Audit Service

---

## Goal (1 sentence)
Define an **immutable, append-only audit event data model** with a **tamper-evident hash chain** to support compliance and forensic traceability.

---

## Scope — IN
- Define AuditEvent entity with append-only semantics
- Per-tenant hash chain (previousHash → currentHash)
- Deterministic hashing algorithm (e.g., SHA-256)
- Database migrations
- Repository/data-access layer (write-only by default)
- Validation to prevent updates/deletes

## Scope — OUT
- No ingestion APIs yet (comes in B3-03)
- No query/filter APIs yet (comes in B3-04)
- No external signing/HSM
- No cross-service calls

---

## Affected service/app
- `/services/audit-service`

---

## Data model changes
### Entity: AuditEvent
- id
- tenantId
- actorUserId (nullable for system)
- action (string)
- resourceType
- resourceId (nullable)
- payload (JSON)
- occurredAt (UTC)
- previousHash (nullable for first event per tenant)
- currentHash

**Rules**
- Rows are immutable after insert
- Hash computed from a canonicalized payload + previousHash

---

## APIs / Events
- None (data layer only)

---

## Security & RBAC
- Database constraints prevent UPDATE/DELETE
- Hash recomputation on read to verify integrity (optional utility)
- No sensitive secrets stored in payload

---

## Audit requirements
- This schema is the **system of record** for audits
- Designed to satisfy tamper-evidence requirements

---

## Observability
- Hash computation and DB errors logged
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly
- [ ] Hash chain validates correctly per tenant
- [ ] UPDATE/DELETE operations are impossible via repository
- [ ] Tests verify immutability and hash correctness

---

## Deliverables
- Full file replacements with file path headers
- Prisma schema + migrations
- Repository with write-only methods
- Hash utility + tests
- Commands to verify:
  - `pnpm -w test`
  - Apply migrations locally

---

## Files to be created / updated (expected)
- `/services/audit-service/prisma/schema.prisma`
- `/services/audit-service/prisma/migrations/**`
- `/services/audit-service/src/audit/repositories/audit.repository.ts`
- `/services/audit-service/src/audit/utils/hash.util.ts`
- `/services/audit-service/test/*.spec.ts`
- `/services/audit-service/README.md`

---

## Notes for Copilot
- Use a stable JSON canonicalization before hashing
- Keep payload flexible but size-limited
- Design for high write volume
- Do NOT add APIs yet
