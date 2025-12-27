export type OrderPermissionKey =
  | 'order:create'
  | 'order:edit'
  | 'order:place'
  | 'order:pay'
  | 'order:cancel';

export const ORDER_PERMISSIONS = {
  CREATE: 'order:create',
  EDIT: 'order:edit',
  PLACE: 'order:place',
  PAY: 'order:pay',
  CANCEL: 'order:cancel',
} as const;
