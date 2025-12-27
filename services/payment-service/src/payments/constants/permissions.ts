export const PAYMENT_PERMISSIONS = {
  VIEW: 'payment:view',
  REFUND: 'payment:refund',
} as const;

export type PaymentPermissionKey = (typeof PAYMENT_PERMISSIONS)[keyof typeof PAYMENT_PERMISSIONS];
