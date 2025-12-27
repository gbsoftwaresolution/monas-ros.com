import { SetMetadata } from '@nestjs/common';

import type { PaymentPermissionKey } from '../constants/permissions.js';

export const REQUIRED_PERMISSIONS_KEY = 'required_permissions';

export const RequirePermissions = (...permissions: PaymentPermissionKey[]) =>
  SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
