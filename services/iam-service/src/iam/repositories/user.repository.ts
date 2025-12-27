/* services/iam-service/src/iam/repositories/user.repository.ts */

import { Injectable } from '@nestjs/common';
import { UserStatus, type Prisma } from '../../generated/prisma/index.js';

import { DatabaseService } from '../../database/database.service.js';

const userPublicSelect = {
  id: true,
  email: true,
  name: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type UserPublic = Prisma.UserGetPayload<{ select: typeof userPublicSelect }>;

@Injectable()
export class UserRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: Prisma.UserCreateInput): Promise<UserPublic> {
    return await this.db.user.create({ data: input, select: userPublicSelect });
  }

  async findById(id: string): Promise<UserPublic | null> {
    return await this.db.user.findUnique({ where: { id }, select: userPublicSelect });
  }

  async findByEmail(email: string): Promise<UserPublic | null> {
    return await this.db.user.findUnique({ where: { email }, select: userPublicSelect });
  }

  async findAuthByEmail(email: string): Promise<Prisma.UserGetPayload<{
    select: {
      id: true;
      email: true;
      status: true;
      passwordHash: true;
      roles: {
        select: {
          scopeId: true;
          role: {
            select: {
              scopeType: true;
              permissions: { select: { permission: { select: { key: true } } } };
            };
          };
        };
      };
    };
  }> | null> {
    return await this.db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        status: true,
        passwordHash: true,
        roles: {
          select: {
            scopeId: true,
            role: {
              select: {
                scopeType: true,
                permissions: { select: { permission: { select: { key: true } } } },
              },
            },
          },
        },
      },
    });
  }

  async list(input: { skip: number; take: number }): Promise<UserPublic[]> {
    return await this.db.user.findMany({
      skip: input.skip,
      take: input.take,
      orderBy: { createdAt: 'desc' },
      select: userPublicSelect,
    });
  }

  async count(): Promise<number> {
    return await this.db.user.count();
  }

  async updateById(id: string, data: Prisma.UserUpdateInput): Promise<UserPublic> {
    return await this.db.user.update({ where: { id }, data, select: userPublicSelect });
  }

  async disableById(id: string): Promise<UserPublic> {
    return await this.updateById(id, { status: UserStatus.DISABLED });
  }

  async touchLastLoginAt(id: string, at: Date): Promise<void> {
    await this.db.user.update({ where: { id }, data: { lastLoginAt: at } });
  }
}
