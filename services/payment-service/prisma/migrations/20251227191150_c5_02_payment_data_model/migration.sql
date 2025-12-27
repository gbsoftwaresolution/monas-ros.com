-- CreateEnum
CREATE TYPE "PaymentIntentStatus" AS ENUM ('CREATED', 'AUTHORIZED', 'CAPTURED', 'CANCELED');

-- CreateEnum
CREATE TYPE "PaymentChargeStatus" AS ENUM ('AUTHORIZED', 'CAPTURED', 'FAILED');

-- CreateEnum
CREATE TYPE "PaymentRefundStatus" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED');

-- CreateTable
CREATE TABLE "payment_intents" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "amount" DECIMAL(65,30) NOT NULL,
    "currency" TEXT NOT NULL,
    "status" "PaymentIntentStatus" NOT NULL DEFAULT 'CREATED',
    "provider" TEXT NOT NULL,
    "providerIntentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_intents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_charges" (
    "id" TEXT NOT NULL,
    "paymentIntentId" TEXT NOT NULL,
    "amount" DECIMAL(65,30) NOT NULL,
    "currency" TEXT NOT NULL,
    "providerChargeId" TEXT,
    "status" "PaymentChargeStatus" NOT NULL DEFAULT 'AUTHORIZED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_charges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_refunds" (
    "id" TEXT NOT NULL,
    "paymentChargeId" TEXT NOT NULL,
    "amount" DECIMAL(65,30) NOT NULL,
    "currency" TEXT NOT NULL,
    "providerRefundId" TEXT,
    "status" "PaymentRefundStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_refunds_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "payment_intents_tenantId_outletId_createdAt_idx" ON "payment_intents"("tenantId", "outletId", "createdAt");

-- CreateIndex
CREATE INDEX "payment_intents_tenantId_outletId_orderId_idx" ON "payment_intents"("tenantId", "outletId", "orderId");

-- CreateIndex
CREATE INDEX "payment_intents_tenantId_outletId_status_updatedAt_idx" ON "payment_intents"("tenantId", "outletId", "status", "updatedAt");

-- CreateIndex
CREATE INDEX "payment_intents_provider_providerIntentId_idx" ON "payment_intents"("provider", "providerIntentId");

-- CreateIndex
CREATE INDEX "payment_charges_paymentIntentId_createdAt_idx" ON "payment_charges"("paymentIntentId", "createdAt");

-- CreateIndex
CREATE INDEX "payment_charges_providerChargeId_idx" ON "payment_charges"("providerChargeId");

-- CreateIndex
CREATE INDEX "payment_charges_status_createdAt_idx" ON "payment_charges"("status", "createdAt");

-- CreateIndex
CREATE INDEX "payment_refunds_paymentChargeId_createdAt_idx" ON "payment_refunds"("paymentChargeId", "createdAt");

-- CreateIndex
CREATE INDEX "payment_refunds_providerRefundId_idx" ON "payment_refunds"("providerRefundId");

-- CreateIndex
CREATE INDEX "payment_refunds_status_createdAt_idx" ON "payment_refunds"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "payment_charges" ADD CONSTRAINT "payment_charges_paymentIntentId_fkey" FOREIGN KEY ("paymentIntentId") REFERENCES "payment_intents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_refunds" ADD CONSTRAINT "payment_refunds_paymentChargeId_fkey" FOREIGN KEY ("paymentChargeId") REFERENCES "payment_charges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

