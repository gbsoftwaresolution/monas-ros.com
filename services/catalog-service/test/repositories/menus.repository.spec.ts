import { jest, describe, it, expect } from '@jest/globals';

import { MenusRepository } from '../../src/catalog/repositories/menus.repository.js';

type DbMock = {
  menu: {
    create: ReturnType<typeof jest.fn>;
    findFirst: ReturnType<typeof jest.fn>;
    update: ReturnType<typeof jest.fn>;
  };
  menuSection: {
    deleteMany: ReturnType<typeof jest.fn>;
    create: ReturnType<typeof jest.fn>;
  };
  menuItem: {
    create: ReturnType<typeof jest.fn>;
  };
  menuVersion: {
    findFirst: ReturnType<typeof jest.fn>;
    create: ReturnType<typeof jest.fn>;
  };
};

function createDbMock(): DbMock {
  return {
    menu: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    menuSection: {
      deleteMany: jest.fn(),
      create: jest.fn(),
    },
    menuItem: {
      create: jest.fn(),
    },
    menuVersion: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };
}

describe('MenusRepository', () => {
  it('findById scopes by tenantId+outletId+id', async () => {
    const db = createDbMock();
    db.menu.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new MenusRepository(db as unknown as never);

    await repo.findById({ tenantId: 't1', outletId: 'o1', id: 'menu1' });

    expect(db.menu.findFirst).toHaveBeenCalledWith({
      where: { id: 'menu1', tenantId: 't1', outletId: 'o1' },
    });
  });

  it('getDraftWithSectionsAndItems scopes and includes ordered sections/items', async () => {
    const db = createDbMock();
    db.menu.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new MenusRepository(db as unknown as never);

    await repo.getDraftWithSectionsAndItems({ tenantId: 't1', outletId: 'o1', id: 'menu1' });

    expect(db.menu.findFirst).toHaveBeenCalledWith({
      where: { id: 'menu1', tenantId: 't1', outletId: 'o1' },
      include: {
        sections: {
          orderBy: { sortOrder: 'asc' },
          include: { items: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  });

  it('createDraft uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.menu.create.mockReturnValue(Promise.resolve({ id: 'menu1' }));

    const repo = new MenusRepository(db as unknown as never);

    await repo.createDraft({ tenantId: 't1', outletId: 'o1' }, tx as unknown as never);

    expect(tx.menu.create).toHaveBeenCalledWith({
      data: { tenantId: 't1', outletId: 'o1', status: 'DRAFT' },
    });
    expect(db.menu.create).not.toHaveBeenCalled();
  });

  it('deleteSectionsByMenuId uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.menuSection.deleteMany.mockReturnValue(Promise.resolve({ count: 0 }));

    const repo = new MenusRepository(db as unknown as never);

    await repo.deleteSectionsByMenuId({ menuId: 'menu1' }, tx as unknown as never);

    expect(tx.menuSection.deleteMany).toHaveBeenCalledWith({ where: { menuId: 'menu1' } });
    expect(db.menuSection.deleteMany).not.toHaveBeenCalled();
  });

  it('createSection uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.menuSection.create.mockReturnValue(Promise.resolve({ id: 's1' }));

    const repo = new MenusRepository(db as unknown as never);

    await repo.createSection(
      { tenantId: 't1', outletId: 'o1', menuId: 'menu1', sortOrder: 10 },
      tx as unknown as never,
    );

    expect(tx.menuSection.create).toHaveBeenCalledWith({
      data: { tenantId: 't1', outletId: 'o1', menuId: 'menu1', sortOrder: 10 },
    });
    expect(db.menuSection.create).not.toHaveBeenCalled();
  });

  it('createMenuItem uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.menuItem.create.mockReturnValue(Promise.resolve({ id: 'mi1' }));

    const repo = new MenusRepository(db as unknown as never);

    await repo.createMenuItem(
      { tenantId: 't1', outletId: 'o1', menuSectionId: 's1', itemId: 'i1', sortOrder: 0 },
      tx as unknown as never,
    );

    expect(tx.menuItem.create).toHaveBeenCalledWith({
      data: { tenantId: 't1', outletId: 'o1', menuSectionId: 's1', itemId: 'i1', sortOrder: 0 },
    });
    expect(db.menuItem.create).not.toHaveBeenCalled();
  });

  it('touchMenu uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.menu.update.mockReturnValue(Promise.resolve({ id: 'menu1' }));

    const repo = new MenusRepository(db as unknown as never);

    await repo.touchMenu({ id: 'menu1' }, tx as unknown as never);

    expect(tx.menu.update).toHaveBeenCalledWith({ where: { id: 'menu1' }, data: {} });
    expect(db.menu.update).not.toHaveBeenCalled();
  });

  it('updateStatusAndVersion uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.menu.update.mockReturnValue(Promise.resolve({ id: 'menu1' }));

    const repo = new MenusRepository(db as unknown as never);

    await repo.updateStatusAndVersion(
      { id: 'menu1', status: 'ACTIVE', version: 2 } as unknown as never,
      tx as unknown as never,
    );

    expect(tx.menu.update).toHaveBeenCalledWith({
      where: { id: 'menu1' },
      data: { status: 'ACTIVE', version: 2 },
    });
    expect(db.menu.update).not.toHaveBeenCalled();
  });

  it('findLatestVersion uses db (no tx) and orders by version desc', async () => {
    const db = createDbMock();
    db.menuVersion.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new MenusRepository(db as unknown as never);

    await repo.findLatestVersion({ menuId: 'menu1' });

    expect(db.menuVersion.findFirst).toHaveBeenCalledWith({
      where: { menuId: 'menu1' },
      orderBy: { version: 'desc' },
    });
  });

  it('findVersionByMenuIdAndVersion scopes by tenantId+outletId+menuId+version', async () => {
    const db = createDbMock();
    db.menuVersion.findFirst.mockReturnValue(Promise.resolve(null));

    const repo = new MenusRepository(db as unknown as never);

    await repo.findVersionByMenuIdAndVersion({
      tenantId: 't1',
      outletId: 'o1',
      menuId: 'menu1',
      version: 2,
    });

    expect(db.menuVersion.findFirst).toHaveBeenCalledWith({
      where: { menuId: 'menu1', tenantId: 't1', outletId: 'o1', version: 2 },
    });
  });

  it('createMenuVersion uses tx when provided', async () => {
    const db = createDbMock();
    const tx = createDbMock();
    tx.menuVersion.create.mockReturnValue(Promise.resolve({ id: 'mv1' }));

    const repo = new MenusRepository(db as unknown as never);

    await repo.createMenuVersion(
      { tenantId: 't1', outletId: 'o1', menuId: 'menu1', version: 2, snapshot: { ok: true } },
      tx as unknown as never,
    );

    expect(tx.menuVersion.create).toHaveBeenCalledWith({
      data: { tenantId: 't1', outletId: 'o1', menuId: 'menu1', version: 2, snapshot: { ok: true } },
    });
    expect(db.menuVersion.create).not.toHaveBeenCalled();
  });
});
