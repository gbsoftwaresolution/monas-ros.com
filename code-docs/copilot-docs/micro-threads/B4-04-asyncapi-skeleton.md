<!-- copilot-docs/micro-threads/B4-04-asyncapi-skeleton.md -->
# Micro-thread B4-04 — AsyncAPI Skeleton (Event Contracts Placeholder)

**Epic:** B — MVP Kernel  
**Thread:** B4 — Contracts Discipline

---

## Goal (1 sentence)
Introduce an **AsyncAPI skeleton** to document **event contracts** early, even if the MVP uses synchronous HTTP, ensuring future async evolution without rewrites.

---

## Scope — IN
- Create AsyncAPI folder structure
- Define base AsyncAPI document (versioned)
- Document placeholder events:
  - audit.event.created
  - order.created (future)
  - order.updated (future)
- Define shared message envelope:
  - eventId
  - eventType
  - occurredAt
  - tenantId
  - payload
- Documentation on how to add new events

## Scope — OUT
- No runtime event publishing
- No message broker setup
- No AsyncAPI validation in CI yet
- No consumer implementations

---

## Affected service/app
- `/libs/contracts`
- Future event-driven services

---

## Data model changes
- None

---

## APIs / Events
- AsyncAPI specifications only

---

## Security & RBAC
- Events must include tenant context
- No sensitive data in payload examples

---

## Audit requirements
- Event contracts reviewed via PRs
- No runtime audit events

---

## Observability
- Event metadata aligns with logging fields

---

## Acceptance criteria (checkbox)
- [ ] AsyncAPI base document exists
- [ ] Event envelope schema defined
- [ ] Placeholder events documented
- [ ] Clear documentation for extending events

---

## Deliverables
- Full file replacements with file path headers
- AsyncAPI YAML file(s)
- README updates explaining usage
- Commands to verify:
  - AsyncAPI file validates (manual or tool)

---

## Files to be created / updated (expected)
- `/libs/contracts/asyncapi/asyncapi.yaml`
- `/libs/contracts/asyncapi/events/*.yaml`
- `/libs/contracts/README.md`

---

## Notes for Copilot
- Use AsyncAPI 2.x
- Keep payload examples minimal
- Design envelope for long-term stability
- This is a placeholder, not execution
