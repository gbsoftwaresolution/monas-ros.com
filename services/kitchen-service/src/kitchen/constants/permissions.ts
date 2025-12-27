export const KITCHEN_PERMISSIONS = {
  VIEW: 'kitchen:view',
  UPDATE: 'kitchen:update',
} as const;

export type KitchenPermissionKey = (typeof KITCHEN_PERMISSIONS)[keyof typeof KITCHEN_PERMISSIONS];
