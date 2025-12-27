export type PricingPermissionKey = 'pricing:view' | 'pricing:manage';

export const PRICING_PERMISSIONS = {
  VIEW: 'pricing:view',
  MANAGE: 'pricing:manage',
} as const;
