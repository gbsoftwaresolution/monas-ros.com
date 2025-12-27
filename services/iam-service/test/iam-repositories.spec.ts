/* services/iam-service/test/iam-repositories.spec.ts */

import { UserRepository } from '../src/iam/repositories/user.repository.js';
import { RoleRepository } from '../src/iam/repositories/role.repository.js';
import { PermissionRepository } from '../src/iam/repositories/permission.repository.js';
import { jest } from '@jest/globals';

import type { Prisma } from '../src/generated/prisma/index.js';
import type { DatabaseService } from '../src/database/database.service.js';

describe('IAM repositories', () => {
  it('UserRepository.create + findByEmail', async () => {
    const userPublic = {
      id: 'u1',
      email: 'a@b.com',
      name: null,
      status: 'ACTIVE',
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const db = {
      user: {
        create: jest.fn(async () => userPublic),
        findUnique: jest.fn(async () => userPublic),
      },
      role: { create: jest.fn(), findUnique: jest.fn(), findMany: jest.fn() },
      permission: { findMany: jest.fn() },
    };

    const repo = new UserRepository(db as unknown as DatabaseService);
    const created = await repo.create({ email: 'a@b.com' } satisfies Prisma.UserCreateInput);
    expect(created.id).toBe('u1');

    const found = await repo.findByEmail('a@b.com');
    expect(found?.email).toBe('a@b.com');
  });

  it('RoleRepository.list orders by name', async () => {
    const db = {
      user: { create: jest.fn(), findUnique: jest.fn() },
      role: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(async () => [{ id: 'r1', name: 'Cashier' }]),
      },
      permission: { findMany: jest.fn() },
    };

    const repo = new RoleRepository(db as unknown as DatabaseService);
    const roles = await repo.list();
    expect(roles).toHaveLength(1);
    expect(db.role.findMany).toHaveBeenCalledWith({ orderBy: { name: 'asc' } });
  });

  it('PermissionRepository.list orders by key', async () => {
    const db = {
      user: { create: jest.fn(), findUnique: jest.fn() },
      role: { create: jest.fn(), findUnique: jest.fn(), findMany: jest.fn() },
      permission: { findMany: jest.fn(async () => [{ id: 'p1', key: 'user:manage' }]) },
    };

    const repo = new PermissionRepository(db as unknown as DatabaseService);
    const permissions = await repo.list();
    expect(permissions[0]?.key).toBe('user:manage');
    expect(db.permission.findMany).toHaveBeenCalledWith({ orderBy: { key: 'asc' } });
  });
});
