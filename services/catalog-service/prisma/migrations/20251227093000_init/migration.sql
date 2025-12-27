-- CreateEnum
CREATE TYPE "CatalogItemType" AS ENUM ('FOOD', 'BEVERAGE');

-- CreateEnum
CREATE TYPE "CatalogItemStatus" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CatalogSelectionType" AS ENUM ('SINGLE', 'MULTI');

-- CreateEnum
CREATE TYPE "CatalogComboStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "CatalogMenuStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CatalogLocale" AS ENUM ('EN', 'AR');

-- CreateEnum
CREATE TYPE "CatalogTranslationField" AS ENUM ('NAME', 'DESCRIPTION');

-- CreateEnum
CREATE TYPE "CatalogEntityType" AS ENUM ('ITEM', 'MODIFIER_GROUP', 'MODIFIER', 'COMBO', 'MENU', 'MENU_SECTION');

-- CreateTable
CREATE TABLE "catalog_items" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "sku" TEXT,
    "type" "CatalogItemType" NOT NULL,
    "status" "CatalogItemStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_modifier_groups" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "selectionType" "CatalogSelectionType" NOT NULL,
    "min" INTEGER NOT NULL,
    "max" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_modifier_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_modifiers" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "modifierGroupId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_modifiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_combos" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "status" "CatalogComboStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_combos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_combo_items" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "comboId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "catalog_combo_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_menus" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" "CatalogMenuStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_menus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_menu_sections" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "menuId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_menu_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_menu_items" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "menuSectionId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_menu_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_menu_versions" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "menuId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "catalog_menu_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_translations" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "outletId" TEXT NOT NULL,
    "entityType" "CatalogEntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "locale" "CatalogLocale" NOT NULL,
    "field" "CatalogTranslationField" NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "catalog_items_tenantId_outletId_idx" ON "catalog_items"("tenantId", "outletId");

-- CreateIndex
CREATE INDEX "catalog_items_tenantId_outletId_status_idx" ON "catalog_items"("tenantId", "outletId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_items_tenantId_outletId_sku_key" ON "catalog_items"("tenantId", "outletId", "sku");

-- CreateIndex
CREATE INDEX "catalog_modifier_groups_tenantId_outletId_idx" ON "catalog_modifier_groups"("tenantId", "outletId");

-- CreateIndex
CREATE INDEX "catalog_modifiers_tenantId_outletId_idx" ON "catalog_modifiers"("tenantId", "outletId");

-- CreateIndex
CREATE INDEX "catalog_modifiers_modifierGroupId_idx" ON "catalog_modifiers"("modifierGroupId");

-- CreateIndex
CREATE INDEX "catalog_combos_tenantId_outletId_idx" ON "catalog_combos"("tenantId", "outletId");

-- CreateIndex
CREATE INDEX "catalog_combos_tenantId_outletId_status_idx" ON "catalog_combos"("tenantId", "outletId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_combo_items_comboId_itemId_key" ON "catalog_combo_items"("comboId", "itemId");

-- CreateIndex
CREATE INDEX "catalog_combo_items_comboId_idx" ON "catalog_combo_items"("comboId");

-- CreateIndex
CREATE INDEX "catalog_combo_items_itemId_idx" ON "catalog_combo_items"("itemId");

-- CreateIndex
CREATE INDEX "catalog_menus_tenantId_outletId_idx" ON "catalog_menus"("tenantId", "outletId");

-- CreateIndex
CREATE INDEX "catalog_menus_tenantId_outletId_status_idx" ON "catalog_menus"("tenantId", "outletId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_menu_sections_menuId_sortOrder_key" ON "catalog_menu_sections"("menuId", "sortOrder");

-- CreateIndex
CREATE INDEX "catalog_menu_sections_menuId_idx" ON "catalog_menu_sections"("menuId");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_menu_items_menuSectionId_itemId_key" ON "catalog_menu_items"("menuSectionId", "itemId");

-- CreateIndex
CREATE INDEX "catalog_menu_items_menuSectionId_idx" ON "catalog_menu_items"("menuSectionId");

-- CreateIndex
CREATE INDEX "catalog_menu_items_itemId_idx" ON "catalog_menu_items"("itemId");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_menu_versions_menuId_version_key" ON "catalog_menu_versions"("menuId", "version");

-- CreateIndex
CREATE INDEX "catalog_menu_versions_tenantId_outletId_menuId_idx" ON "catalog_menu_versions"("tenantId", "outletId", "menuId");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_translations_tenantId_outletId_entityType_entityId_locale_field_key" ON "catalog_translations"("tenantId", "outletId", "entityType", "entityId", "locale", "field");

-- CreateIndex
CREATE INDEX "catalog_translations_tenantId_outletId_entityType_entityId_idx" ON "catalog_translations"("tenantId", "outletId", "entityType", "entityId");

-- AddForeignKey
ALTER TABLE "catalog_modifiers" ADD CONSTRAINT "catalog_modifiers_modifierGroupId_fkey" FOREIGN KEY ("modifierGroupId") REFERENCES "catalog_modifier_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_combo_items" ADD CONSTRAINT "catalog_combo_items_comboId_fkey" FOREIGN KEY ("comboId") REFERENCES "catalog_combos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_combo_items" ADD CONSTRAINT "catalog_combo_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "catalog_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_menu_sections" ADD CONSTRAINT "catalog_menu_sections_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "catalog_menus"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_menu_items" ADD CONSTRAINT "catalog_menu_items_menuSectionId_fkey" FOREIGN KEY ("menuSectionId") REFERENCES "catalog_menu_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_menu_items" ADD CONSTRAINT "catalog_menu_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "catalog_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_menu_versions" ADD CONSTRAINT "catalog_menu_versions_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "catalog_menus"("id") ON DELETE CASCADE ON UPDATE CASCADE;
