-- CreateEnum
CREATE TYPE "PricingChannel" AS ENUM ('POS', 'ONLINE', 'KIOSK');

-- CreateEnum
CREATE TYPE "PriceBookStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateTable
CREATE TABLE "pricing_price_books" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "channel" "PricingChannel" NOT NULL,
    "status" "PriceBookStatus" NOT NULL DEFAULT 'INACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pricing_price_books_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pricing_price_book_items" (
    "id" TEXT NOT NULL,
    "priceBookId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "price" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pricing_price_book_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pricing_price_books_tenantId_outletId_channel_idx" ON "pricing_price_books"("tenantId", "outletId", "channel");

-- CreateIndex
CREATE INDEX "pricing_price_books_tenantId_outletId_status_idx" ON "pricing_price_books"("tenantId", "outletId", "status");

-- Partial unique index: enforce only one ACTIVE price book per outlet+channel.
CREATE UNIQUE INDEX "pricing_price_books_one_active_per_outlet_channel" ON "pricing_price_books"("tenantId", "outletId", "channel") WHERE ("status" = 'ACTIVE');

-- CreateIndex
CREATE UNIQUE INDEX "pricing_price_book_items_priceBookId_itemId_key" ON "pricing_price_book_items"("priceBookId", "itemId");

-- CreateIndex
CREATE INDEX "pricing_price_book_items_itemId_idx" ON "pricing_price_book_items"("itemId");

-- AddForeignKey
ALTER TABLE "pricing_price_book_items" ADD CONSTRAINT "pricing_price_book_items_priceBookId_fkey" FOREIGN KEY ("priceBookId") REFERENCES "pricing_price_books"("id") ON DELETE CASCADE ON UPDATE CASCADE;
