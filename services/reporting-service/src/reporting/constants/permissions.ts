export const REPORTING_PERMISSIONS = {
  ADMIN: 'reporting:admin',
} as const;

export type ReportingPermissionKey = (typeof REPORTING_PERMISSIONS)[keyof typeof REPORTING_PERMISSIONS];
