<!-- copilot-docs/micro-threads/D2-03-aggregation-jobs.md -->
# Micro-thread D2-03 — Aggregation Jobs (Orders → Reporting, Invoices → Tax)

**Epic:** D — Compliance & Finance  
**Thread:** D2 — Reporting & Analytics

---

## Goal (1 sentence)
Implement **idempotent daily aggregation jobs** that transform Orders, Payments, Invoices, and Kitchen data into **read-optimized reporting tables**.

---

## Scope — IN
- Scheduled aggregation jobs (daily, per outlet):
  - Orders → DailySalesSummary, ItemSalesSummary
  - Invoices → TaxSummary
  - Payments → PaymentSummary
  - Kitchen tickets → KitchenKpiSummary
- Job orchestration (cron / worker)
- Idempotent job design (re-runnable safely)
- Backfill support for historical dates
- Transactional writes to reporting tables
- Error handling + retries
- Job observability (metrics + logs)

## Scope — OUT
- No real-time streaming
- No near-real-time dashboards
- No external BI exports
- No UI triggers

---

## Affected service/app
- `/services/reporting-service`

---

## Data model changes
- None (uses schema from D2-02)

---

## APIs / Events
- Internal job runners only
- Optional admin-only endpoint:
  - `POST /jobs/aggregate?date=YYYY-MM-DD`

---

## Security & RBAC
- Jobs run with service credentials
- Manual trigger endpoint (if exposed) restricted to `reporting:admin`

---

## Audit requirements
- Job executions logged with date + outcome
- Rebuild capability documented

---

## Observability
- Metrics:
  - job_duration_seconds
  - job_success_total
  - job_failure_total
- Logs include aggregation window and counts

---

## Acceptance criteria (checkbox)
- [ ] Daily aggregation runs successfully
- [ ] Jobs are idempotent (safe re-run)
- [ ] Backfill works for historical dates
- [ ] Partial failures handled gracefully
- [ ] Metrics and logs visible

---

## Deliverables
- Full file replacements with file path headers
- Job runner implementation
- Aggregation logic modules
- Tests (unit + integration)
- Updated README with run instructions
- Commands to verify:
  - `pnpm -w test`
  - Run job locally for sample date

---

## Files to be created / updated (expected)
- `/services/reporting-service/src/jobs/daily-aggregation.job.ts`
- `/services/reporting-service/src/jobs/job-runner.ts`
- `/services/reporting-service/src/reporting/aggregators/*.ts`
- `/services/reporting-service/test/aggregation.spec.ts`
- `/services/reporting-service/README.md`

---

## Notes for Copilot
- Design aggregators as pure functions where possible
- Avoid cross-day leakage
- Always compute from source-of-truth tables
- Reporting correctness > speed
