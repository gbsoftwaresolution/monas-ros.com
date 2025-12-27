/* services/tenant-service/src/tenancy/constants/permissions.ts */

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

export function isPermissionKey(value: string): value is PermissionKey {
  // Keep this O(n) check small; list is short in MVP.
  return (PERMISSIONS as readonly string[]).includes(value);
}
