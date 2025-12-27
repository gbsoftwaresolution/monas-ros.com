-- D1-04: Ensure one invoice per (tenant, outlet, order) for idempotent issuance.

ALTER TABLE "invoices"
ADD CONSTRAINT "invoices_tenantId_outletId_orderId_key"
UNIQUE ("tenantId", "outletId", "orderId");
