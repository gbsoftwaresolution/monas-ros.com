<!-- copilot-docs/micro-threads/A2-04-container-build-pipeline-stub.md -->
# Micro-thread A2-04 — Container Build Pipeline Stub (Service Template Only)

**Epic:** A — Repo Foundation  
**Thread:** A2 — CI/CD Baseline

---

## Goal (1 sentence)
Add a **minimal GitHub Actions workflow** that can build service container images once service templates add Dockerfiles.

---

## Scope — IN
- GitHub Actions workflow that:
  - triggers on PRs/pushes *only when* service Dockerfiles change
  - can be run manually via `workflow_dispatch`
  - builds images locally in CI (no push)
  - does not require secrets

## Scope — OUT
- No publishing to registries
- No Docker layer caching
- No SBOM generation (comes later)
- No signing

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
- [ ] Workflow exists and is readable
- [ ] Workflow requires no secrets
- [ ] Workflow runs only when Dockerfiles exist/changed (or manually)
- [ ] Workflow does not fail on repos without service Dockerfiles

---

## Deliverables
- Full file replacements with file path headers

---

## Files to be created / updated (expected)
- `/.github/workflows/container-build.yml`

