export type CatalogPermissionKey = 'catalog:view' | 'catalog:manage';

export const CATALOG_PERMISSIONS = {
  VIEW: 'catalog:view',
  MANAGE: 'catalog:manage',
} as const;
