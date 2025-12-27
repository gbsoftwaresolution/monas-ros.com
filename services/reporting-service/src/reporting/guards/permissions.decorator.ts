import { SetMetadata } from '@nestjs/common';

import type { ReportingPermissionKey } from '../constants/permissions.js';

export const REQUIRED_PERMISSIONS_KEY = 'requiredPermissions';

export const RequirePermissions = (...permissions: ReportingPermissionKey[]): MethodDecorator & ClassDecorator =>
  SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
