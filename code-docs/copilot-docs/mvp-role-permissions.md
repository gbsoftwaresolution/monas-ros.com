<!-- copilot-docs/mvp-role-permissions.md -->
# MVP RBAC — Roles & Permissions (Baseline)

This document defines the **minimum** permission set for MVP.

## Roles (locked)
- Tenant Owner
- Outlet Manager
- Cashier
- Kitchen Staff

## Permission keys (examples)
Format: `<resource>:<action>`

### IAM / Tenancy
- `tenant:manage`
- `outlet:manage`
- `user:manage`
- `role:manage`

### Catalog/Pricing
- `catalog:manage`
- `pricing:manage`

### Orders
- `order:create`
- `order:update`
- `order:cancel`
- `order:discount` (manager approval)
- `order:refund` (manager approval)
- `order:void` (manager approval)
- `order:send_to_kitchen`
- `order:complete`

### Kitchen
- `kds:view`
- `kds:start`
- `kds:bump`
- `kds:recall`

### Payments / Invoicing
- `payment:capture`
- `payment:refund` (manager approval)
- `invoice:issue`
- `creditnote:issue` (manager approval)

### Cash control
- `shift:open`
- `shift:close`
- `cash:reconcile` (manager)

## Role mapping (baseline)
### Tenant Owner
- All permissions, tenant scope

### Outlet Manager
- All operational permissions within outlet scope
- Can approve: discounts/voids/refunds, cash reconciliation

### Cashier
- Can checkout + capture payments + issue invoice
- Cannot approve manager actions; cannot reconcile cash

### Kitchen Staff
- KDS-only actions; no POS/payment access

**Last updated:** 2025-12-25
