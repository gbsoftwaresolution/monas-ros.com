import { SetMetadata } from '@nestjs/common';

import type { OrderPermissionKey } from '../constants/permissions.js';

export const REQUIRED_PERMISSIONS_KEY = 'requiredPermissions';

export const RequirePermissions = (
  ...permissions: OrderPermissionKey[]
): MethodDecorator & ClassDecorator => SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
