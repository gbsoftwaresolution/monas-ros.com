<!-- copilot-docs/micro-threads/C4-02-kitchen-ticket-data-model.md -->
# Micro-thread C4-02 — Kitchen Ticket Data Model (Tickets, Items, Status)

**Epic:** C — Restaurant Core Services  
**Thread:** C4 — Kitchen (KDS)

---

## Goal (1 sentence)
Define the **kitchen ticket data model** with migrations to support KDS ticket creation, line-level prep status, and timing metrics.

---

## Scope — IN
- Define kitchen entities:
  - KitchenTicket
  - KitchenTicketItem
  - KitchenStation (optional MVP-lite)
- Ticket lifecycle states:
  - NEW
  - IN_PROGRESS
  - READY
  - COMPLETED
  - CANCELED
- Item lifecycle states:
  - QUEUED
  - COOKING
  - READY
  - SERVED
- Link tickets to Orders:
  - orderId reference (UUID)
  - orderNumber snapshot (optional)
- Snapshots for:
  - itemName
  - modifiers (text snapshot)
  - notes
- Timing fields:
  - createdAt
  - startedAt
  - readyAt
  - completedAt
- Prisma schema (or chosen ORM)
- Database migrations
- Repository/data-access layer
- Indexes for hot reads (outletId, status, createdAt)

## Scope — OUT
- No APIs yet (comes in C4-03)
- No printer integration
- No routing rules engine
- No SLA alerts
- No cross-service calls

---

## Affected service/app
- `/services/kitchen-service`

---

## Data model changes
### Entity: KitchenTicket
- id
- tenantId
- outletId
- orderId
- status
- notes (optional)
- stationId (optional)
- createdAt / updatedAt
- startedAt / readyAt / completedAt / canceledAt

### Entity: KitchenTicketItem
- id
- ticketId
- itemId
- itemNameSnapshot
- qty
- modifiersSnapshot (string/json)
- status
- sortOrder

### Entity: KitchenStation (optional)
- id
- tenantId
- outletId
- name
- status

---

## APIs / Events
- None (data layer only)

---

## Security & RBAC
- Tenant + outlet scoping enforced
- No sensitive data stored

---

## Audit requirements
- No audit events emitted yet
- Schema supports future audit hooks on status changes

---

## Observability
- DB errors logged via structured logger
- Migration failures logged clearly

---

## Acceptance criteria (checkbox)
- [ ] Migrations apply cleanly
- [ ] Ticket and item state enums support MVP flow
- [ ] Snapshots allow KDS display without extra lookups
- [ ] Indexes support high-frequency KDS polling
- [ ] Repository tests pass

---

## Deliverables
- Full file replacements with file path headers
- Prisma schema + migrations
- Repository layer + tests
- Commands to verify:
  - `pnpm -w test`
  - Apply migrations locally

---

## Files to be created / updated (expected)
- `/services/kitchen-service/prisma/schema.prisma`
- `/services/kitchen-service/prisma/migrations/**`
- `/services/kitchen-service/src/kitchen/repositories/*.ts`
- `/services/kitchen-service/src/kitchen/constants/ticket-status.ts`
- `/services/kitchen-service/test/*.spec.ts`
- `/services/kitchen-service/README.md`

---

## Notes for Copilot
- Optimize for read-heavy workload
- Treat ticket snapshots as immutable
- Avoid high-cardinality fields in indexes
- This model must support KDS UI without extra calls
