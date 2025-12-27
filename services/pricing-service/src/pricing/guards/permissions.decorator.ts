import { SetMetadata } from '@nestjs/common';

import type { PricingPermissionKey } from '../constants/permissions.js';

export const REQUIRED_PERMISSIONS_KEY = 'requiredPermissions';

export const RequirePermissions = (
  ...permissions: PricingPermissionKey[]
): MethodDecorator & ClassDecorator => SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
