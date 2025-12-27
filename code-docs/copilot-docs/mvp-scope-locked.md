<!-- copilot-docs/mvp-scope-locked.md -->
# Restaurant OS — MVP Scope (LOCKED)

**Status:** Locked execution contract.  
**Change control:** Use `copilot-docs/change-request-template.md` and append approved entries to `copilot-docs/change-requests.md`.

---

## MVP Goal
Enable **one real restaurant outlet** to:
- Take orders
- Prepare food
- Collect money
- Close the day correctly  
with **audit safety** and **no data corruption**

**Target:** 8–10 weeks

---

## 1) Supported Business Shape (MVP ONLY)
- ✅ Single tenant
- ✅ Single brand
- ✅ 1–2 outlets
- ❌ No franchises
- ❌ No multi-country HQ

---

## 2) Supported Channels
- ✅ Dine-in
- ✅ Takeaway
- ❌ Delivery (own riders)
- ❌ Delivery aggregators
- ❌ QR ordering
- ❌ Kiosk

---

## 3) Apps INCLUDED
- ✅ POS app (Angular)
- ✅ KDS app (Angular)
- ✅ Admin app (Angular)

---

## 4) Backend Services INCLUDED (ONLY these)
- ✅ `services/iam-service`
- ✅ `services/tenant-service`
- ✅ `services/audit-service`
- ✅ `services/catalog-service`
- ✅ `services/pricing-service`
- ✅ `services/order-service`
- ✅ `services/kitchen-service`
- ✅ `services/payment-service`
- ✅ `services/invoicing-tax-service`
- 🚫 `services/inventory-service` (stub only)

---

## 5) RBAC (Locked Role Set)
- Tenant Owner
- Outlet Manager
- Cashier
- Kitchen Staff

Manager approval required for:
- Discounts
- Voids
- Refunds

---

## 6) Menu & Pricing (Controlled)
- Items, modifiers, combos
- Arabic + English translations
- Single active menu per outlet
- Channel pricing: dine-in vs takeaway
- Manual 86’ing only

---

## 7) Orders & Tables
- Order lifecycle: create → pay → send to kitchen → complete
- Simple split bills
- Tables: open/close, merge/split (simple)

---

## 8) Kitchen (KDS)
- Tickets, start/bump/recall
- Basic timers

---

## 9) Payments (STRICT)
- Cash
- **One** card provider abstraction (mock provider allowed for MVP)

---

## 10) Invoicing & Tax (Baseline Only)
- VAT **or** GST baseline
- Sequential invoice numbers
- Credit notes for refunds
- Daily Z report

---

## 11) Cash Control (Mandatory)
- Open shift
- Close shift
- Cash variance logged + audited

---

## 12) Reporting (Bare Minimum)
- Daily sales
- Tax summary
- Cash variance
- Item sales
- CSV export only

---

## 13) Offline Support (MVP LEVEL)
- Basic retry on network failure
- **No** full offline-first sync/reconciliation UI

---

## 14) Explicitly OUT of MVP (Do Not Build)
- Inventory procurement/GRN
- Delivery aggregators
- Loyalty/wallet
- Workforce scheduling
- Franchising
- Advanced promotions
- AI/forecasting
- QR ordering
- Kiosk
- Waiter handheld app
- Full offline-first reconciliation UI

---

## 15) Go/No-Go Acceptance Criteria (MVP)
MVP is “go-live ready” only if:
- Cashier can complete a full shift end-to-end
- Kitchen can run lunch rush without paper
- Manager can close the day without Excel
- Refunds/voids/discounts have clean audit trails + approvals
- Receipts/invoices are correct (totals/tax) in Arabic + English

**Last updated:** 2025-12-25
