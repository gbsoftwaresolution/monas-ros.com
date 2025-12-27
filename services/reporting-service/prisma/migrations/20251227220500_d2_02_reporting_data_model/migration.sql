-- Micro-thread D2-02 — Reporting Data Model (Sales, Tax, Kitchen KPIs)

-- CreateEnum
CREATE TYPE "SalesChannel" AS ENUM ('POS', 'ONLINE', 'KIOSK');

-- CreateEnum
CREATE TYPE "TaxType" AS ENUM ('VAT', 'GST');

-- CreateTable
CREATE TABLE "daily_sales_summaries" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "businessDate" DATE NOT NULL,
    "channel" "SalesChannel" NOT NULL,
    "currency" TEXT NOT NULL,
    "grossSales" INTEGER NOT NULL,
    "netSales" INTEGER NOT NULL,
    "discountsTotal" INTEGER NOT NULL,
    "taxTotal" INTEGER NOT NULL,
    "refundsTotal" INTEGER NOT NULL,
    "ordersCount" INTEGER NOT NULL,
    "averageOrderValue" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_sales_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_sales_summaries" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "businessDate" DATE NOT NULL,
    "channel" "SalesChannel" NOT NULL,
    "itemId" TEXT NOT NULL,
    "itemNameSnapshot" TEXT NOT NULL,
    "qtySold" INTEGER NOT NULL,
    "grossSales" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_sales_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tax_summaries" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "businessDate" DATE NOT NULL,
    "channel" "SalesChannel" NOT NULL,
    "taxType" "TaxType" NOT NULL,
    "taxRate" TEXT NOT NULL,
    "taxableAmount" INTEGER NOT NULL,
    "taxAmount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tax_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_summaries" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "businessDate" DATE NOT NULL,
    "channel" "SalesChannel" NOT NULL,
    "provider" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "capturedAmount" INTEGER NOT NULL,
    "refundedAmount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kitchen_kpi_summaries" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "businessDate" DATE NOT NULL,
    "channel" "SalesChannel" NOT NULL,
    "avgPrepTimeSeconds" INTEGER NOT NULL,
    "ticketsCount" INTEGER NOT NULL,
    "lateTicketsCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kitchen_kpi_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "daily_sales_summaries_tenantId_outletId_businessDate_channel_idx" ON "daily_sales_summaries"("tenantId", "outletId", "businessDate", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "daily_sales_summaries_tenantId_outletId_businessDate_channel_currency_key" ON "daily_sales_summaries"("tenantId", "outletId", "businessDate", "channel", "currency");

-- CreateIndex
CREATE INDEX "item_sales_summaries_tenantId_outletId_businessDate_channel_idx" ON "item_sales_summaries"("tenantId", "outletId", "businessDate", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "item_sales_summaries_tenantId_outletId_businessDate_channel_itemId_key" ON "item_sales_summaries"("tenantId", "outletId", "businessDate", "channel", "itemId");

-- CreateIndex
CREATE INDEX "tax_summaries_tenantId_outletId_businessDate_channel_idx" ON "tax_summaries"("tenantId", "outletId", "businessDate", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "tax_summaries_tenantId_outletId_businessDate_channel_taxType_taxRate_key" ON "tax_summaries"("tenantId", "outletId", "businessDate", "channel", "taxType", "taxRate");

-- CreateIndex
CREATE INDEX "payment_summaries_tenantId_outletId_businessDate_channel_idx" ON "payment_summaries"("tenantId", "outletId", "businessDate", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "payment_summaries_tenantId_outletId_businessDate_channel_provider_method_key" ON "payment_summaries"("tenantId", "outletId", "businessDate", "channel", "provider", "method");

-- CreateIndex
CREATE INDEX "kitchen_kpi_summaries_tenantId_outletId_businessDate_channel_idx" ON "kitchen_kpi_summaries"("tenantId", "outletId", "businessDate", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "kitchen_kpi_summaries_tenantId_outletId_businessDate_channel_key" ON "kitchen_kpi_summaries"("tenantId", "outletId", "businessDate", "channel");
