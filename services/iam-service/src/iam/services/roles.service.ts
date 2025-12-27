/* services/iam-service/src/iam/services/roles.service.ts */

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, RoleScopeType } from '../../generated/prisma/index.js';

import { createLogger } from '@monas-ros/observability';

import type { PermissionKey } from '../constants/permissions.js';
import { PermissionRepository } from '../repositories/permission.repository.js';
import { RolePermissionRepository } from '../repositories/role-permission.repository.js';
import { RoleRepository } from '../repositories/role.repository.js';
import { UserRoleRepository } from '../repositories/user-role.repository.js';

@Injectable()
export class RolesService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'iam-service' });

  constructor(
    private readonly roles: RoleRepository,
    private readonly permissions: PermissionRepository,
    private readonly rolePermissions: RolePermissionRepository,
    private readonly userRoles: UserRoleRepository,
  ) {}

  async listRoles() {
    return await this.roles.list();
  }

  async createRole(input: { name: string; scopeType: RoleScopeType }) {
    try {
      const created = await this.roles.create({ name: input.name, scopeType: input.scopeType });
      this.logger.info('iam.role.created', {
        roleId: created.id,
        scopeType: created.scopeType,
        name: created.name,
      });
      return created;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Role already exists');
      }
      throw err;
    }
  }

  async listPermissions() {
    return await this.permissions.list();
  }

  async assignPermissionsToRole(roleId: string, permissionKeys: PermissionKey[]) {
    const role = await this.roles.findById(roleId);
    if (!role) throw new NotFoundException('Role not found');

    const perms = await this.permissions.findByKeys(permissionKeys);
    const foundKeys = new Set(perms.map((p) => p.key as PermissionKey));
    const missing = permissionKeys.filter((k) => !foundKeys.has(k));
    if (missing.length) throw new BadRequestException('Unknown permission keys');

    await this.rolePermissions.assignMany(
      roleId,
      perms.map((p) => p.id),
    );
    this.logger.info('iam.role.permissions.assigned', { roleId, permissionCount: perms.length });
    return { roleId, permissionKeys: perms.map((p) => p.key as PermissionKey) };
  }

  async assignRoleToUser(input: {
    userId: string;
    roleId: string;
    scopeId: string;
    actorTenantId?: string;
    actorOutletIds?: string[];
  }) {
    const role = await this.roles.findById(input.roleId);
    if (!role) throw new NotFoundException('Role not found');

    if (role.scopeType === RoleScopeType.TENANT) {
      if (!input.actorTenantId || input.actorTenantId !== input.scopeId) {
        throw new ForbiddenException('Forbidden');
      }
    }
    if (role.scopeType === RoleScopeType.OUTLET) {
      const allowed = new Set(input.actorOutletIds ?? []);
      if (!allowed.has(input.scopeId)) throw new ForbiddenException('Forbidden');
    }

    try {
      await this.userRoles.assign(input.userId, input.roleId, input.scopeId);
      this.logger.info('iam.user.role.assigned', {
        userId: input.userId,
        roleId: input.roleId,
        scopeId: input.scopeId,
      });
      return { userId: input.userId, roleId: input.roleId, scopeId: input.scopeId };
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Role already assigned');
      }
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
        throw new NotFoundException('User not found');
      }
      throw err;
    }
  }
}
