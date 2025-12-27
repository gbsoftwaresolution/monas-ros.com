/* services/tenant-service/src/tenancy/guards/permissions.decorator.ts */

import { SetMetadata } from '@nestjs/common';

import type { PermissionKey } from '../constants/permissions.js';

export const REQUIRED_PERMISSIONS_KEY = 'requiredPermissions';

export const RequirePermissions = (
  ...permissions: PermissionKey[]
): MethodDecorator & ClassDecorator => SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
