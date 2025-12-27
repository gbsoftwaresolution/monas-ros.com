<!-- copilot-docs/micro-thread-template.md -->
# Micro-thread Template (MANDATORY)

Copy/paste this into Copilot Chat. Fill all fields.  
If any section is missing, the micro-thread is **invalid**.

---

### Micro-thread: <UNIQUE_ID> — <Short Name>
**Epic:** <Epic name>  
**Thread:** <Thread name>  

## Goal (1 sentence)
<What capability this delivers>

## Scope — IN
- <explicit>
- <explicit>

## Scope — OUT
- <explicitly excluded to prevent drift>

## Affected service/app
- <services/... or apps/...>

## Data model changes
- Tables/entities:
- New fields:
- Migration notes:

## APIs / Events
- Endpoints added/changed:
- Events emitted/consumed (AsyncAPI):

## Security & RBAC
- Roles allowed:
- Approvals required:

## Audit requirements
- Must emit audit events for:

## Observability
- Logs:
- Metrics:
- Traces:

## Acceptance criteria (checkbox)
- [ ] <testable outcome>
- [ ] <testable outcome>

## Deliverables
- Full file replacements (with file path header comment)
- Tests
- DB migrations
- Commands to verify: `pnpm -w lint`, `pnpm -w test`, `pnpm -w build`

---

## Review checklist (human)
- Scope matches `mvp-scope-locked.md`
- Meets `definition-of-done.md`
- No shared DBs
- Tests + migrations present
