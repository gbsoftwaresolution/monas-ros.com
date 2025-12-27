<!-- copilot-docs/micro-threads/B1-01-iam-service-scaffold.md -->
# Micro-thread B1-01 — IAM Service Scaffold (Clone from Template)

**Epic:** B — MVP Kernel  
**Thread:** B1 — IAM (RBAC + Auth)

---

## Goal (1 sentence)
Create the **IAM service scaffold** by cloning the canonical NestJS service template, establishing the foundation for authentication and RBAC without adding business logic yet.

---

## Scope — IN
- Clone `/services/_template` into `/services/iam-service`
- Rename service identifiers (name, ports, service labels)
- Update environment variables specific to IAM
- Wire observability (logs, traces, metrics) as inherited from template
- Health, readiness, metrics, swagger endpoints functional
- Test harness runs successfully for IAM service

## Scope — OUT
- No IAM domain models yet (users, roles, permissions)
- No login or token issuance
- No RBAC enforcement logic
- No database schema beyond empty baseline
- No cross-service calls

---

## Affected service/app
- `/services/iam-service`

---

## Data model changes
- None (template baseline only)

---

## APIs / Events
- Inherited infrastructure endpoints only:
  - `GET /healthz`
  - `GET /readyz`
  - `GET /metrics`
  - Swagger UI

---

## Security & RBAC
- Auth skeleton present but **not enforced** on any route yet
- No role or permission checks

---

## Audit requirements
- No audit events emitted in this thread

---

## Observability
- Logs, traces, metrics enabled by default
- Service name correctly labeled as `iam-service`

---

## Acceptance criteria (checkbox)
- [ ] `iam-service` boots successfully
- [ ] Health and readiness endpoints return 200
- [ ] Swagger UI loads
- [ ] Unit + E2E tests pass
- [ ] No IAM business logic exists yet

---

## Deliverables
- Full file replacements with file path headers
- New service created under `/services/iam-service`
- README updated for IAM service
- Commands to verify:
  - `pnpm -w build`
  - `pnpm -w test`
  - `pnpm -w lint`

---

## Files to be created / updated (expected)
- `/services/iam-service/**` (all files cloned and renamed)
- `/services/iam-service/README.md`
- Root docs updated if service list is referenced

---

## Notes for Copilot
- Copy template structure exactly, then rename
- Do NOT add IAM entities or logic yet
- Ensure no references to `_template` remain
- This is pure scaffolding
