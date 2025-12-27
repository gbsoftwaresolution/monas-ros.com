<!-- copilot-docs/micro-threads/A2-03-dependency-secrets-scanning.md -->
# Micro-thread A2-03 — Dependency & Secrets Scanning Baseline

**Epic:** A — Repo Foundation  
**Thread:** A2 — CI/CD Baseline

---

## Goal (1 sentence)
Add **baseline security scanning** to CI to detect **vulnerable dependencies and leaked secrets** early, without blocking MVP velocity.

---

## Scope — IN
- Dependency vulnerability scanning using GitHub-native tools
- Secrets scanning using GitHub-native capabilities
- CI job that runs on PRs and `main`
- Non-blocking alerts initially (fail on critical only, or report-only as configured)

## Scope — OUT
- No third-party SaaS scanners
- No license compliance enforcement
- No container image scanning
- No custom rulesets beyond defaults

---

## Affected service/app
- Repository infrastructure only

---

## Data model changes
- None

---

## APIs / Events
- None

---

## Security & RBAC
- Not applicable

---

## Audit requirements
- Not applicable

---

## Observability
- Not applicable

---

## Acceptance criteria (checkbox)
- [ ] Dependency vulnerabilities are scanned on PRs
- [ ] Secrets scanning is enabled and active
- [ ] Findings are visible in GitHub Security tab
- [ ] CI remains green for low/medium findings (configurable)
- [ ] No secrets required for scanners to run

---

## Deliverables
- Full file replacements with file path headers
- Updated CI workflow(s) only
- Documentation comments explaining scanner behavior

---

## Files to be created / updated (expected)
- `/.github/workflows/ci.yml`
- Optional: `/.github/dependabot.yml`

---

## Notes for Copilot
- Prefer **GitHub Advanced Security defaults** when available
- If Advanced Security is not enabled, use Dependabot alerts
- Keep configuration minimal and understandable
- Do NOT block MVP on non-critical findings
