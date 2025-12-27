-- C3-04: Order Placement & State Transitions
-- Add canceledReason to orders.

ALTER TABLE "orders"
ADD COLUMN "canceledReason" TEXT;
