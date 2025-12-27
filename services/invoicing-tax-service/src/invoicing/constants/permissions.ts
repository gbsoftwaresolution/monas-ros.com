export const INVOICING_PERMISSIONS = {
  ISSUE: 'invoice:issue',
  VIEW: 'invoice:view',
  VOID: 'invoice:void',
} as const;

export type InvoicingPermissionKey =
  (typeof INVOICING_PERMISSIONS)[keyof typeof INVOICING_PERMISSIONS];
