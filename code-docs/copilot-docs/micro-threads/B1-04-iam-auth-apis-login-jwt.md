<!-- copilot-docs/micro-threads/B1-04-iam-auth-apis-login-jwt.md -->
# Micro-thread B1-04 — IAM Auth APIs (Login + JWT Issuance)

**Epic:** B — MVP Kernel  
**Thread:** B1 — IAM (RBAC + Auth)

---

## Goal (1 sentence)
Implement **basic authentication APIs** in IAM to allow users to **log in and receive JWTs**, enabling real secured access to all other services.

---

## Scope — IN
- Login endpoint using:
  - email + password
  - bcrypt password verification
- JWT issuance:
  - access token only (MVP)
  - configurable expiry
- Token payload includes:
  - userId
  - tenantId
  - outletIds (if applicable)
- Password hashing on user creation (hook into B1-03 create user)
- Rate limiting on login endpoint
- Swagger documentation

## Scope — OUT
- No refresh tokens
- No MFA
- No SSO / external IdP
- No password reset / forgot password
- No session management

---

## Affected service/app
- `/services/iam-service`

---

## Data model changes
- Add fields to **User**:
  - passwordHash
  - lastLoginAt (optional)

---

## APIs / Events
### Auth
- `POST /auth/login`

---

## Security & RBAC
- Passwords:
  - never stored in plain text
  - hashed with bcrypt (configurable rounds)
- Login failures return generic error (no user enumeration)
- JWT signed with environment-provided secret/private key
- JWT expiry enforced by auth guard

---

## Audit requirements
- Login attempts logged (success/failure)
- No audit events yet (comes in B3)

---

## Observability
- Login success/failure logged (info/warn)
- Rate limit violations logged
- CorrelationId present

---

## Acceptance criteria (checkbox)
- [ ] Valid credentials return signed JWT
- [ ] Invalid credentials return 401 with generic message
- [ ] JWT accepted by auth guard in other endpoints
- [ ] Passwords are hashed and never returned
- [ ] Unit + E2E tests cover login success and failure

---

## Deliverables
- Full file replacements with file path headers
- Controllers, services, DTOs
- Password hashing utilities
- Updated tests
- Updated OpenAPI docs
- Commands to verify:
  - `pnpm -w test`
  - `pnpm -w build`

---

## Files to be created / updated (expected)
- `/services/iam-service/src/auth/auth.controller.ts`
- `/services/iam-service/src/auth/auth.service.ts`
- `/services/iam-service/src/auth/dto/login.dto.ts`
- `/services/iam-service/src/iam/services/user.service.ts` (password hashing hook)
- `/services/iam-service/prisma/schema.prisma`
- `/services/iam-service/prisma/migrations/**`
- `/services/iam-service/test/auth.e2e-spec.ts`
- `/services/iam-service/README.md`

---

## Notes for Copilot
- Keep auth logic minimal and explicit
- Use environment variables for secrets
- Do NOT introduce refresh tokens
- This enables secure access for the entire platform
