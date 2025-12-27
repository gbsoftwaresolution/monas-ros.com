<!-- copilot-docs/micro-threads/C2-04-price-resolution-api.md -->
# Micro-thread C2-04 — Price Resolution API (Runtime Lookup)

**Epic:** C — Restaurant Core Services  
**Thread:** C2 — Pricing

---

## Goal (1 sentence)
Expose a **high-performance price resolution API** used by POS, Orders, and Kiosk to resolve the **effective price** for an item at runtime.

---

## Scope — IN
- Read-only API to resolve price:
  - Inputs: tenantId, outletId, channel, itemId
- Resolution rules:
  - Find ACTIVE PriceBook for (outlet, channel)
  - Resolve PriceBookItem for itemId
- Batch resolution support (multiple itemIds)
- Strong performance guarantees (indexed lookups)
- RBAC enforcement (pricing:view)
- Swagger documentation

## Scope — OUT
- No discounts/promotions
- No tax calculation
- No caching layer yet (can be added later)
- No fallback hierarchy (tenant-level pricing)
- No audit events yet

---

## Affected service/app
- `/services/pricing-service`

---

## Data model changes
- None

---

## APIs / Events
### Price Resolution
- `POST /prices/resolve`
- `POST /prices/resolve/batch`

**Request (single)**
```json
{
  "outletId": "uuid",
  "channel": "POS",
  "itemId": "uuid"
}
```

---

## Security & RBAC
- Authentication required
- Permission: `pricing:view`
- Outlet scope enforced strictly

---

## Audit requirements
- No audit events emitted
- Designed to add read-audit later if required

---

## Observability
- Resolution latency logged (debug/trace)
- Errors logged with correlationId
- No price values logged in error paths

---

## Acceptance criteria (checkbox)
- [ ] Single item price resolves correctly
- [ ] Batch resolution works efficiently
- [ ] Unauthorized access denied
- [ ] Lookup uses indexed queries only
- [ ] Unit + E2E tests cover resolution paths

---

## Deliverables
- Full file replacements with file path headers
- Controller, service, DTOs
- Query optimizations
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/pricing-service/src/pricing/controllers/price-resolution.controller.ts`
- `/services/pricing-service/src/pricing/services/price-resolution.service.ts`
- `/services/pricing-service/src/pricing/dto/resolve-price.dto.ts`
- `/services/pricing-service/test/price-resolution.e2e-spec.ts`
- `/services/pricing-service/README.md`

---

## Notes for Copilot
- Optimize for read-heavy workload
- Keep logic deterministic
- No side effects or writes
- This is a POS-critical endpoint
