/* services/audit-service/src/audit/guards/permissions.decorator.ts */

import { SetMetadata } from '@nestjs/common';

import type { AuditPermissionKey } from '../constants/permissions.js';

export const REQUIRED_PERMISSIONS_KEY = 'requiredPermissions';

export const RequirePermissions = (
  ...permissions: AuditPermissionKey[]
): MethodDecorator & ClassDecorator => SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
