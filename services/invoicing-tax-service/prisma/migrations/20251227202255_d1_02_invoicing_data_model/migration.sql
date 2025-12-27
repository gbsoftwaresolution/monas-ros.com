-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('ISSUED', 'VOIDED');

-- CreateEnum
CREATE TYPE "InvoiceTaxType" AS ENUM ('VAT', 'GST');

-- CreateTable
CREATE TABLE "invoices" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "invoiceDate" TIMESTAMP(3) NOT NULL,
    "currency" TEXT NOT NULL,
    "subtotal" DECIMAL(65,30) NOT NULL,
    "taxTotal" DECIMAL(65,30) NOT NULL,
    "grandTotal" DECIMAL(65,30) NOT NULL,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'ISSUED',
    "country" TEXT NOT NULL,
    "fiscalSnapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_lines" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "itemNameSnapshot" TEXT NOT NULL,
    "qty" DECIMAL(65,30) NOT NULL,
    "unitPriceSnapshot" DECIMAL(65,30) NOT NULL,
    "lineTotal" DECIMAL(65,30) NOT NULL,

    CONSTRAINT "invoice_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_tax_lines" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "taxType" "InvoiceTaxType" NOT NULL,
    "taxRate" DECIMAL(65,30) NOT NULL,
    "taxableAmount" DECIMAL(65,30) NOT NULL,
    "taxAmount" DECIMAL(65,30) NOT NULL,

    CONSTRAINT "invoice_tax_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_number_series" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "nextNumber" INTEGER NOT NULL DEFAULT 1,
    "fiscalYear" INTEGER NOT NULL,
    "country" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoice_number_series_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "invoices_tenantId_outletId_invoiceDate_idx" ON "invoices"("tenantId", "outletId", "invoiceDate");

-- CreateIndex
CREATE INDEX "invoices_tenantId_outletId_status_updatedAt_idx" ON "invoices"("tenantId", "outletId", "status", "updatedAt");

-- CreateIndex
CREATE INDEX "invoices_tenantId_outletId_orderId_idx" ON "invoices"("tenantId", "outletId", "orderId");

-- CreateIndex
CREATE INDEX "invoices_tenantId_outletId_country_invoiceDate_idx" ON "invoices"("tenantId", "outletId", "country", "invoiceDate");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_tenantId_outletId_invoiceNumber_key" ON "invoices"("tenantId", "outletId", "invoiceNumber");

-- CreateIndex
CREATE INDEX "invoice_lines_invoiceId_idx" ON "invoice_lines"("invoiceId");

-- CreateIndex
CREATE INDEX "invoice_tax_lines_invoiceId_idx" ON "invoice_tax_lines"("invoiceId");

-- CreateIndex
CREATE INDEX "invoice_tax_lines_invoiceId_taxType_idx" ON "invoice_tax_lines"("invoiceId", "taxType");

-- CreateIndex
CREATE INDEX "invoice_number_series_tenantId_outletId_country_fiscalYear_idx" ON "invoice_number_series"("tenantId", "outletId", "country", "fiscalYear");

-- CreateIndex
CREATE UNIQUE INDEX "invoice_number_series_tenantId_outletId_country_fiscalYear__key" ON "invoice_number_series"("tenantId", "outletId", "country", "fiscalYear", "prefix");

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_tax_lines" ADD CONSTRAINT "invoice_tax_lines_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

