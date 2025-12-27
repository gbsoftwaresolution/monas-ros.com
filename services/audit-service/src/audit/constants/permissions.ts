/* services/audit-service/src/audit/constants/permissions.ts */

export const AUDIT_PERMISSIONS = ['audit:view', 'audit:write'] as const;

export type AuditPermissionKey = (typeof AUDIT_PERMISSIONS)[number];
