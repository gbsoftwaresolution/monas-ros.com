<!-- copilot-docs/micro-threads/C4-03-kitchen-ticket-apis.md -->
# Micro-thread C4-03 — Kitchen Ticket APIs (Create, Queue, Update Status)

**Epic:** C — Restaurant Core Services  
**Thread:** C4 — Kitchen (KDS)

---

## Goal (1 sentence)
Expose **RBAC-protected Kitchen APIs** to create tickets from placed orders, list the kitchen queue, and update item/ticket statuses in real time.

---

## Scope — IN
- REST APIs for:
  - Create kitchen ticket from Order (internal)
  - List active tickets by outlet/station
  - Get ticket details
  - Update ticket status
  - Update ticket item status
- Validation rules:
  - Only PLACED/PAID orders can generate tickets
  - Terminal states cannot regress
- RBAC enforcement (kitchen:view / kitchen:update)
- Outlet scoping from JWT context
- Swagger documentation

## Scope — OUT
- No printer/KDS hardware integration
- No SLA alerts or timers
- No batch updates
- No cross-outlet visibility
- No audit events yet

---

## Affected service/app
- `/services/kitchen-service`

---

## Data model changes
- None (uses schema from C4-02)

---

## APIs / Events
### Ticket Creation (Internal)
- `POST /tickets/from-order`

### Ticket Read
- `GET /tickets`
- `GET /tickets/:id`

### Ticket Updates
- `POST /tickets/:id/start`
- `POST /tickets/:id/ready`
- `POST /tickets/:id/complete`
- `POST /tickets/:id/cancel`

### Ticket Item Updates
- `POST /tickets/:id/items/:itemId/start`
- `POST /tickets/:id/items/:itemId/ready`
- `POST /tickets/:id/items/:itemId/serve`

---

## Security & RBAC
- Authentication required
- Permissions:
  - `kitchen:view` for reads
  - `kitchen:update` for status changes
- Internal endpoint guarded (service-to-service)

---

## Audit requirements
- No audit events yet
- Code structured to add audit on status changes later

---

## Observability
- Ticket creation and status changes logged (info)
- Invalid transitions logged (warn)
- Errors logged with correlationId

---

## Acceptance criteria (checkbox)
- [ ] Tickets created only from valid orders
- [ ] Active ticket queue lists correctly
- [ ] Status transitions enforced
- [ ] RBAC denies unauthorized access
- [ ] Unit + E2E tests cover ticket flows

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- Status transition logic
- Tests (unit + e2e)
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/kitchen-service/src/kitchen/controllers/ticket.controller.ts`
- `/services/kitchen-service/src/kitchen/services/ticket.service.ts`
- `/services/kitchen-service/src/kitchen/dto/*.ts`
- `/services/kitchen-service/test/ticket.e2e-spec.ts`
- `/services/kitchen-service/README.md`

---

## Notes for Copilot
- Enforce state transitions strictly
- Optimize list endpoint for polling
- Keep internal order→ticket API protected
- This is the live kitchen workflow
