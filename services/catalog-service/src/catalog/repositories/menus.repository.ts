import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { CatalogMenuStatus } from '../../generated/prisma/index.js';

import type { CatalogDbClient } from './catalog-db-client.js';

@Injectable()
export class MenusRepository {
  constructor(private readonly db: DatabaseService) {}

  private client(tx?: CatalogDbClient): CatalogDbClient {
    return tx ?? this.db;
  }

  createDraft(input: { tenantId: string; outletId: string }, tx?: CatalogDbClient) {
    const prisma = this.client(tx);
    return prisma.menu.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        status: CatalogMenuStatus.DRAFT,
      },
    });
  }

  findById(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.menu.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  getDraftWithSectionsAndItems(input: { tenantId: string; outletId: string; id: string }) {
    return this.db.menu.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
      include: {
        sections: {
          orderBy: { sortOrder: 'asc' },
          include: { items: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  deleteSectionsByMenuId(input: { menuId: string }, tx: CatalogDbClient) {
    const prisma = this.client(tx);
    return prisma.menuSection.deleteMany({ where: { menuId: input.menuId } });
  }

  createSection(
    input: { tenantId: string; outletId: string; menuId: string; sortOrder: number },
    tx: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.menuSection.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        menuId: input.menuId,
        sortOrder: input.sortOrder,
      },
    });
  }

  createMenuItem(
    input: {
      tenantId: string;
      outletId: string;
      menuSectionId: string;
      itemId: string;
      sortOrder: number;
    },
    tx: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.menuItem.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        menuSectionId: input.menuSectionId,
        itemId: input.itemId,
        sortOrder: input.sortOrder,
      },
    });
  }

  touchMenu(input: { id: string }, tx: CatalogDbClient) {
    const prisma = this.client(tx);
    return prisma.menu.update({ where: { id: input.id }, data: {} });
  }

  updateStatusAndVersion(
    input: { id: string; status: CatalogMenuStatus; version: number },
    tx: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.menu.update({
      where: { id: input.id },
      data: { status: input.status, version: input.version },
    });
  }

  findLatestVersion(input: { menuId: string }) {
    return this.db.menuVersion.findFirst({
      where: { menuId: input.menuId },
      orderBy: { version: 'desc' },
    });
  }

  createMenuVersion(
    input: {
      tenantId: string;
      outletId: string;
      menuId: string;
      version: number;
      snapshot: unknown;
    },
    tx: CatalogDbClient,
  ) {
    const prisma = this.client(tx);
    return prisma.menuVersion.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        menuId: input.menuId,
        version: input.version,
        snapshot: input.snapshot as never,
      },
    });
  }

  findVersionByMenuIdAndVersion(input: {
    tenantId: string;
    outletId: string;
    menuId: string;
    version: number;
  }) {
    return this.db.menuVersion.findFirst({
      where: {
        menuId: input.menuId,
        tenantId: input.tenantId,
        outletId: input.outletId,
        version: input.version,
      },
    });
  }
}
