/* services/iam-service/src/iam/services/users.service.ts */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/index.js';

import { createLogger } from '@monas-ros/observability';

import { hashPassword } from '../../auth/password.js';

import { UserRepository } from '../repositories/user.repository.js';

@Injectable()
export class UsersService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'iam-service' });

  constructor(private readonly users: UserRepository) {}

  async create(input: { email: string; name?: string; password: string }) {
    try {
      const passwordHash = await hashPassword(input.password);
      const created = await this.users.create({
        email: input.email,
        ...(input.name !== undefined ? { name: input.name } : {}),
        passwordHash,
      });
      this.logger.info('iam.user.created', { userId: created.id, email: created.email });
      return created;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('User already exists');
      }
      throw err;
    }
  }

  async list(input: { page: number; pageSize: number }) {
    const skip = (input.page - 1) * input.pageSize;
    const take = input.pageSize;
    const [data, total] = await Promise.all([this.users.list({ skip, take }), this.users.count()]);
    return { data, page: input.page, pageSize: input.pageSize, total };
  }

  async update(id: string, input: { email?: string; name?: string }) {
    try {
      const data: Prisma.UserUpdateInput = {};
      if (input.email !== undefined) data.email = input.email;
      if (input.name !== undefined) data.name = input.name;

      const updated = await this.users.updateById(id, data);
      this.logger.info('iam.user.updated', { userId: updated.id });
      return updated;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        throw new NotFoundException('User not found');
      }
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Email already in use');
      }
      throw err;
    }
  }

  async disable(id: string) {
    try {
      const updated = await this.users.disableById(id);
      this.logger.info('iam.user.disabled', { userId: updated.id });
      return updated;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        throw new NotFoundException('User not found');
      }
      throw err;
    }
  }
}
