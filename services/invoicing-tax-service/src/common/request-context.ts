/* services/invoicing-tax-service/src/common/request-context.ts */

export type AuthContext = {
  userId: string;
  tenantId?: string;
  outletIds?: string[];
  permissions?: string[];
};

export type RequestContext = {
  auth?: AuthContext;
};

export type RequestWithContext = {
  context?: RequestContext;
  headers?: Record<string, unknown>;
  method?: string;
  url?: string;
  route?: { path?: string };
};
