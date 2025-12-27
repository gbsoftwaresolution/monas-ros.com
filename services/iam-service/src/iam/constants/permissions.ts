/* services/iam-service/src/iam/constants/permissions.ts */

export const PERMISSIONS = [
  // IAM / Tenancy
  'tenant:manage',
  'outlet:manage',
  'user:manage',
  'role:manage',

  // Catalog / Pricing
  'catalog:manage',
  'pricing:manage',

  // Orders
  'order:create',
  'order:update',
  'order:cancel',
  'order:discount',
  'order:refund',
  'order:void',
  'order:send_to_kitchen',
  'order:complete',

  // Kitchen
  'kds:view',
  'kds:start',
  'kds:bump',
  'kds:recall',

  // Payments / Invoicing
  'payment:capture',
  'payment:refund',
  'invoice:issue',
  'creditnote:issue',

  // Cash control
  'shift:open',
  'shift:close',
  'cash:reconcile',
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];

export const ROLE_NAMES = {
  TENANT_OWNER: 'Tenant Owner',
  OUTLET_MANAGER: 'Outlet Manager',
  CASHIER: 'Cashier',
  KITCHEN_STAFF: 'Kitchen Staff',
} as const;
