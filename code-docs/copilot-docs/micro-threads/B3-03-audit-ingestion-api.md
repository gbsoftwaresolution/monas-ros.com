<!-- copilot-docs/micro-threads/B3-03-audit-ingestion-api.md -->
# Micro-thread B3-03 — Audit Ingestion API (Internal, Append-only)

**Epic:** B — MVP Kernel  
**Thread:** B3 — Audit Service

---

## Goal (1 sentence)
Expose a **secure, internal-only audit ingestion API** that allows platform services to **append immutable audit events** safely and consistently.

---

## Scope — IN
- REST API to append audit events (write-only)
- Authentication required (service-to-service or admin token)
- Strict validation of audit payload
- Enforce append-only semantics at API + repository layers
- Rate limiting and payload size limits
- Swagger documentation (marked internal)

## Scope — OUT
- No public access
- No update/delete endpoints
- No query/search endpoints (comes in B3-04)
- No async/event-bus ingestion (future)

---

## Affected service/app
- `/services/audit-service`

---

## Data model changes
- None (uses schema from B3-02)

---

## APIs / Events
### Audit
- `POST /audit-events`

**Request (example)**
```json
{
  "tenantId": "uuid",
  "actorUserId": "uuid | null",
  "action": "order.refund",
  "resourceType": "order",
  "resourceId": "uuid",
  "payload": { "amount": 25.0 }
}
```

---

## Security & RBAC
- Endpoint requires authentication
- Only allow calls from:
  - internal services
  - privileged admin roles
- Validate tenantId against token context
- Reject oversized or malformed payloads

---

## Audit requirements
- This endpoint is the **only write path** for audit events
- Failed writes must be logged (not audited)

---

## Observability
- Successful writes logged at info level
- Failures logged at error level with correlationId
- No sensitive payload fields logged

---

## Acceptance criteria (checkbox)
- [ ] Valid requests append audit events successfully
- [ ] Invalid requests are rejected with clear errors
- [ ] UPDATE/DELETE operations are impossible
- [ ] Hash chain continues correctly across writes
- [ ] Unit + E2E tests cover ingestion

---

## Deliverables
- Full file replacements with file path headers
- Controller, service, DTOs
- Guards for internal access
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/audit-service/src/audit/controllers/audit.controller.ts`
- `/services/audit-service/src/audit/services/audit.service.ts`
- `/services/audit-service/src/audit/dto/create-audit-event.dto.ts`
- `/services/audit-service/src/audit/guards/internal.guard.ts`
- `/services/audit-service/test/audit.e2e-spec.ts`
- `/services/audit-service/README.md`

---

## Notes for Copilot
- Treat this API as write-once, forever
- Keep validation strict
- Do NOT add read endpoints
- Mark Swagger tags as internal
