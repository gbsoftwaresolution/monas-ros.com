<!-- copilot-docs/micro-threads/D1-04-invoice-issuance-apis.md -->
# Micro-thread D1-04 — Invoice Issuance APIs (Issue from Order, Void, Query)

**Epic:** D — Compliance & Finance  
**Thread:** D1 — Invoicing & Tax

---

## Goal (1 sentence)
Expose **compliance-safe invoice APIs** to issue invoices from paid orders, void invoices under strict rules, and query invoices for reporting and audits.

---

## Scope — IN
- REST APIs for:
  - Issue invoice from Order (PAID only)
  - Void invoice (with reason, rules enforced)
  - Get invoice by id
  - List invoices by outlet/date range
- Integrate **Tax Engine (D1-03)** during issuance
- Deterministic invoice numbering via series (transactional)
- Immutable fiscal snapshot persisted on issuance
- RBAC enforcement:
  - `invoice:issue`
  - `invoice:view`
  - `invoice:void`
- Idempotency for issue endpoint
- Swagger documentation

## Scope — OUT
- No PDF rendering (comes later)
- No government e-invoicing (ZATCA/GST portals)
- No accounting exports
- No credit notes (future)
- No amendments (void + reissue only)

---

## Affected service/app
- `/services/invoicing-tax-service`

---

## Data model changes
- None (uses schema from D1-02)

---

## APIs / Events
### Invoices
- `POST /invoices/issue`
- `POST /invoices/:id/void`
- `GET /invoices/:id`
- `GET /invoices`

**Issue Request (example)**
```json
{
  "orderId": "uuid"
}
```

---

## Security & Compliance
- Only PAID orders can be invoiced
- Issued invoices are immutable
- Void allowed only per jurisdiction rules (flag-driven)
- Number series updates are atomic
- Tenant + outlet scoping enforced

---

## Audit requirements
- Emit audit events on:
  - invoice issued
  - invoice voided
- Persist fiscal snapshot for audits

---

## Observability
- Issuance and void actions logged (info)
- Validation failures logged (warn)
- Errors logged with correlationId

---

## Acceptance criteria (checkbox)
- [ ] Invoice issues successfully from PAID order
- [ ] Tax totals match tax engine output
- [ ] Numbering is sequential with no gaps
- [ ] Void rules enforced
- [ ] RBAC denies unauthorized access
- [ ] Unit + E2E tests cover issuance/void/query

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- Integration with tax engine
- Audit hooks
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/invoicing-tax-service/src/invoicing/controllers/invoice.controller.ts`
- `/services/invoicing-tax-service/src/invoicing/services/invoice.service.ts`
- `/services/invoicing-tax-service/src/invoicing/dto/*.ts`
- `/services/invoicing-tax-service/test/invoice.e2e-spec.ts`
- `/services/invoicing-tax-service/README.md`

---

## Notes for Copilot
- Use transactions for issue/numbering
- Never recompute invoice from live order after issuance
- Enforce immutability strictly
- This completes MVP Invoicing
