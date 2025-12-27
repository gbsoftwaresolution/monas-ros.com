<!-- copilot-docs/micro-threads/D1-03-tax-calculation-engine.md -->
# Micro-thread D1-03 — Tax Calculation Engine (VAT/GST Rules, Rounding, Exemptions)

**Epic:** D — Compliance & Finance  
**Thread:** D1 — Invoicing & Tax

---

## Goal (1 sentence)
Implement a **deterministic tax calculation engine** for **VAT (GCC)** and **GST (India)** with correct rounding, line-level tax breakdowns, and exemption handling.

---

## Scope — IN
- Tax calculation library inside invoicing-tax-service:
  - VAT mode (percentage, inclusive/exclusive)
  - GST mode (CGST/SGST vs IGST based on place-of-supply flags)
- Inputs:
  - order lines (qty, unit price)
  - outlet country + tax regime
  - tax rates (configured per outlet)
- Outputs:
  - invoice tax lines
  - taxTotal
  - line totals (if needed)
- Rounding rules:
  - currency minor units (e.g., 2 decimals)
  - deterministic rounding at line then header (documented)
- Exempt/zero-rated items support (flag-driven)
- Unit tests covering edge cases

## Scope — OUT
- No government e-invoicing APIs
- No PDF generation
- No accounting exports
- No dynamic tax rate lookup service
- No promotions interaction (tax after discounts comes later)

---

## Affected service/app
-- `/services/invoicing-tax-service`

---

## Data model changes
- None (logic only)

---

## APIs / Events
- None yet (engine only; issuance APIs come in D1-04)

---

## Security & Compliance
- Deterministic results for audit repeatability
- No external calls during calculation (pure function)

---

## Audit requirements
- Calculation inputs and outputs stored in invoice fiscalSnapshot (later)
- Engine must be test-covered for compliance confidence

---

## Observability
- Calculation errors logged with correlationId (no sensitive data)

---

## Acceptance criteria (checkbox)
- [ ] VAT inclusive/exclusive works correctly
- [ ] GST splits correctly (CGST/SGST vs IGST)
- [ ] Rounding is deterministic and documented
- [ ] Exempt/zero-rated items supported
- [ ] Unit tests cover edge cases

---

## Deliverables
- Full file replacements with file path headers
- Tax engine module + tests
- README documenting rules + rounding strategy
- Commands to verify:
  - `pnpm -w test`

---

## Files to be created / updated (expected)
-- `/services/invoicing-tax-service/src/tax/tax-engine.ts`
-- `/services/invoicing-tax-service/src/tax/tax.types.ts`
-- `/services/invoicing-tax-service/src/tax/tax-engine.spec.ts`
-- `/services/invoicing-tax-service/README.md`

---

## Notes for Copilot
- Keep engine pure and deterministic
- Avoid floating point errors (use decimal library or integer minor units)
- Make GST rules configurable, not hard-coded per state
- This is compliance-critical logic
