/* services/iam-service/src/iam/dto/roles.dto.ts */

import { ArrayNotEmpty, IsArray, IsEnum, IsString } from 'class-validator';

import { RoleScopeType } from '../../generated/prisma/index.js';

import type { PermissionKey } from '../constants/permissions.js';

export class CreateRoleDto {
  @IsString()
  name!: string;

  @IsEnum(RoleScopeType)
  scopeType!: RoleScopeType;
}

export class AssignRolePermissionsDto {
  @IsArray()
  @ArrayNotEmpty()
  permissionKeys!: PermissionKey[];
}

export class AssignUserRoleDto {
  @IsString()
  roleId!: string;

  @IsString()
  scopeId!: string;
}
