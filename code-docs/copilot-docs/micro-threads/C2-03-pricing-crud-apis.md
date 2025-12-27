<!-- copilot-docs/micro-threads/C2-03-pricing-crud-apis.md -->
# Micro-thread C2-03 — Pricing CRUD APIs (PriceBooks & PriceBookItems)

**Epic:** C — Restaurant Core Services  
**Thread:** C2 — Pricing

---

## Goal (1 sentence)
Expose **RBAC-protected CRUD APIs** for **PriceBooks and PriceBookItems** so outlets can manage prices safely per channel.

---

## Scope — IN
- REST APIs for:
  - PriceBooks (create, get, list, activate/deactivate)
  - PriceBookItems (create, get, list, update)
- Validation rules:
  - Only one ACTIVE PriceBook per (outlet, channel)
  - Currency consistency within a PriceBook
- Pagination on list endpoints
- RBAC enforcement (pricing:manage / pricing:view)
- Tenant/outlet scoping from JWT context
- Swagger documentation

## Scope — OUT
- No discounts/promotions
- No tax calculation
- No bulk import
- No audit events yet (hook later)

---

## Affected service/app
- `/services/pricing-service`

---

## Data model changes
- None (uses schema from C2-02)

---

## APIs / Events
### PriceBooks
- `POST /price-books`
- `GET /price-books`
- `GET /price-books/:id`
- `POST /price-books/:id/activate`
- `POST /price-books/:id/deactivate`

### PriceBookItems
- `POST /price-book-items`
- `GET /price-book-items`
- `PATCH /price-book-items/:id`

---

## Security & RBAC
- Authentication required for all endpoints
- Permissions:
  - `pricing:manage` for write
  - `pricing:view` for read
- Outlet scoping enforced strictly

---

## Audit requirements
- No audit events in this thread
- Structure code to add audit hooks later

---

## Observability
- Write operations logged (info)
- Errors logged with correlationId
- No sensitive data logged

---

## Acceptance criteria (checkbox)
- [ ] CRUD APIs work end-to-end
- [ ] Only one ACTIVE price book per outlet+channel
- [ ] RBAC denies unauthorized access
- [ ] Pagination works on list endpoints
- [ ] Swagger docs are accurate
- [ ] Unit + E2E tests cover core flows

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- RBAC guards reused from IAM
- Updated tests
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/pricing-service/src/pricing/controllers/*.ts`
- `/services/pricing-service/src/pricing/services/*.ts`
- `/services/pricing-service/src/pricing/dto/*.ts`
- `/services/pricing-service/test/*.spec.ts`
- `/services/pricing-service/README.md`

---

## Notes for Copilot
- Keep controllers thin; logic in services
- Enforce ACTIVE price book constraint transactionally
- Design APIs for high read volume
- Follow standard error model strictly
