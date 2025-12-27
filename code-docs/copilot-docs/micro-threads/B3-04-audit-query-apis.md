<!-- copilot-docs/micro-threads/B3-04-audit-query-apis.md -->
# Micro-thread B3-04 — Audit Query APIs (Read-only, Filtered, RBAC-protected)

**Epic:** B — MVP Kernel  
**Thread:** B3 — Audit Service

---

## Goal (1 sentence)
Expose **secure, read-only audit query APIs** with filtering and RBAC so authorized users can **inspect audit trails** without compromising immutability.

---

## Scope — IN
- Read-only REST APIs to query audit events
- Filtering by:
  - tenantId
  - date range
  - actorUserId
  - action
  - resourceType / resourceId
- Pagination (cursor or offset)
- RBAC enforcement (auditor/admin roles)
- Strict tenant scoping
- Swagger documentation

## Scope — OUT
- No update/delete endpoints
- No export/download yet
- No real-time streaming
- No analytics/aggregation endpoints

---

## Affected service/app
- `/services/audit-service`

---

## Data model changes
- None

---

## APIs / Events
### Audit
- `GET /audit-events`
- `GET /audit-events/:id`

---

## Security & RBAC
- All endpoints require authentication
- Only users with:
  - `audit:view`
  - or platform admin roles
- Tenant isolation enforced
- Payload redaction if needed (configurable)

---

## Audit requirements
- Read access must NOT mutate audit data
- All queries are logged (access logging)

---

## Observability
- Query access logged at info level
- Errors logged with correlationId
- No sensitive payload fields logged

---

## Acceptance criteria (checkbox)
- [ ] Authorized users can query audit events
- [ ] Unauthorized access is denied (403)
- [ ] Filtering and pagination work correctly
- [ ] No mutation of audit data is possible
- [ ] Unit + E2E tests cover access rules

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- RBAC guards
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/audit-service/src/audit/controllers/audit-query.controller.ts`
- `/services/audit-service/src/audit/services/audit-query.service.ts`
- `/services/audit-service/src/audit/dto/query-audit.dto.ts`
- `/services/audit-service/test/audit-query.e2e-spec.ts`
- `/services/audit-service/README.md`

---

## Notes for Copilot
- Enforce immutability strictly
- Keep filters index-friendly
- Avoid leaking sensitive payload data
- This completes the MVP Audit service
