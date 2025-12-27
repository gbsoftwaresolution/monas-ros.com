-- C4-02: Kitchen Ticket Data Model

-- Drop template noop table if it exists (C4-01 scaffold).
DROP TABLE IF EXISTS "_template_noop";

-- Enums
DO $$ BEGIN
  CREATE TYPE "KitchenTicketStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'READY', 'COMPLETED', 'CANCELED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "KitchenTicketItemStatus" AS ENUM ('QUEUED', 'COOKING', 'READY', 'SERVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "KitchenStationStatus" AS ENUM ('ACTIVE', 'INACTIVE');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Tables
CREATE TABLE IF NOT EXISTS "kitchen_stations" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "outletId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "status" "KitchenStationStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "kitchen_stations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "kitchen_stations_tenantId_outletId_name_key" ON "kitchen_stations"("tenantId", "outletId", "name");
CREATE INDEX IF NOT EXISTS "kitchen_stations_tenantId_outletId_idx" ON "kitchen_stations"("tenantId", "outletId");

CREATE TABLE IF NOT EXISTS "kitchen_tickets" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "outletId" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "orderNumberSnapshot" TEXT,
  "status" "KitchenTicketStatus" NOT NULL DEFAULT 'NEW',
  "notes" TEXT,
  "stationId" TEXT,
  "startedAt" TIMESTAMP(3),
  "readyAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "canceledAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "kitchen_tickets_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "kitchen_tickets"
  ADD CONSTRAINT "kitchen_tickets_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "kitchen_stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "kitchen_tickets_tenantId_outletId_status_idx" ON "kitchen_tickets"("tenantId", "outletId", "status");
CREATE INDEX IF NOT EXISTS "kitchen_tickets_tenantId_outletId_createdAt_idx" ON "kitchen_tickets"("tenantId", "outletId", "createdAt");
CREATE INDEX IF NOT EXISTS "kitchen_tickets_outletId_status_createdAt_idx" ON "kitchen_tickets"("outletId", "status", "createdAt");

CREATE TABLE IF NOT EXISTS "kitchen_ticket_items" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "outletId" TEXT NOT NULL,
  "ticketId" TEXT NOT NULL,
  "itemId" TEXT NOT NULL,
  "itemNameSnapshot" TEXT NOT NULL,
  "qty" INTEGER NOT NULL,
  "modifiersSnapshot" JSONB,
  "status" "KitchenTicketItemStatus" NOT NULL DEFAULT 'QUEUED',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "kitchen_ticket_items_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "kitchen_ticket_items"
  ADD CONSTRAINT "kitchen_ticket_items_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "kitchen_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "kitchen_ticket_items_ticketId_idx" ON "kitchen_ticket_items"("ticketId");
CREATE INDEX IF NOT EXISTS "kitchen_ticket_items_tenantId_outletId_idx" ON "kitchen_ticket_items"("tenantId", "outletId");
