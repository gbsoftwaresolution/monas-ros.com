/* services/iam-service/src/iam/iam.module.ts */

import { Module } from '@nestjs/common';

import { AuthController } from '../auth/auth.controller.js';
import { AuthService } from '../auth/auth.service.js';
import { LoginRateLimiter } from '../auth/login-rate-limiter.service.js';

import { UsersController } from './controllers/users.controller.js';
import { RolesController } from './controllers/roles.controller.js';
import { PermissionsController } from './controllers/permissions.controller.js';

import { PermissionGuard } from './guards/permission.guard.js';
import { IamAuthorizationService } from './services/iam-authorization.service.js';
import { UsersService } from './services/users.service.js';
import { RolesService } from './services/roles.service.js';

import { PermissionRepository } from './repositories/permission.repository.js';
import { RoleRepository } from './repositories/role.repository.js';
import { RolePermissionRepository } from './repositories/role-permission.repository.js';
import { UserRepository } from './repositories/user.repository.js';
import { UserRoleRepository } from './repositories/user-role.repository.js';

@Module({
  controllers: [AuthController, UsersController, RolesController, PermissionsController],
  providers: [
    AuthService,
    LoginRateLimiter,
    PermissionGuard,
    IamAuthorizationService,
    UsersService,
    RolesService,
    UserRepository,
    RoleRepository,
    PermissionRepository,
    UserRoleRepository,
    RolePermissionRepository,
  ],
  exports: [IamAuthorizationService],
})
export class IamModule {}
