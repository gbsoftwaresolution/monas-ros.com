-- D1-04: Persist Idempotency-Key replays for invoice issuance.

CREATE TABLE IF NOT EXISTS "invoice_issue_idempotency_keys" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "outletId" TEXT NOT NULL,
  "route" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "invoiceId" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "invoice_issue_idempotency_keys_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "invoice_issue_idempotency_keys_tenantId_outletId_route_key_key" UNIQUE ("tenantId", "outletId", "route", "key")
);

CREATE INDEX IF NOT EXISTS "invoice_issue_idempotency_keys_invoiceId_idx" ON "invoice_issue_idempotency_keys" ("invoiceId");
