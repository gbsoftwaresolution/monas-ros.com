-- CreateEnum
CREATE TYPE "TenantStatus" AS ENUM ('ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "OutletStatus" AS ENUM ('ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "TaxRegime" AS ENUM ('VAT', 'GST');

-- CreateTable
CREATE TABLE "tenancy_tenants" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "status" "TenantStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenancy_tenants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenancy_brands" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenancy_brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenancy_outlets" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "taxRegime" "TaxRegime" NOT NULL,
    "status" "OutletStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenancy_outlets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenancy_legal_entities" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "registrationNumber" TEXT,
    "country" TEXT NOT NULL,
    "taxNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenancy_legal_entities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tenancy_brands_tenantId_idx" ON "tenancy_brands"("tenantId");

-- CreateIndex
CREATE INDEX "tenancy_outlets_tenantId_idx" ON "tenancy_outlets"("tenantId");

-- CreateIndex
CREATE INDEX "tenancy_outlets_brandId_idx" ON "tenancy_outlets"("brandId");

-- CreateIndex
CREATE INDEX "tenancy_legal_entities_tenantId_idx" ON "tenancy_legal_entities"("tenantId");

-- AddForeignKey
ALTER TABLE "tenancy_brands" ADD CONSTRAINT "tenancy_brands_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenancy_tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenancy_outlets" ADD CONSTRAINT "tenancy_outlets_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenancy_tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenancy_outlets" ADD CONSTRAINT "tenancy_outlets_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "tenancy_brands"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenancy_legal_entities" ADD CONSTRAINT "tenancy_legal_entities_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenancy_tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
