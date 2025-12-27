/* services/invoicing-tax-service/src/config/env.ts */

type AppEnv = 'development' | 'test' | 'production';

function asAppEnv(value: string | undefined): AppEnv {
  if (value === 'production') return 'production';
  if (value === 'test') return 'test';
  return 'development';
}

function asPort(value: string | undefined): number {
  const n = Number(value ?? 3000);
  if (!Number.isInteger(n) || n <= 0 || n > 65535) throw new Error('PORT must be a valid TCP port');
  return n;
}

function asBodyLimit(value: string | undefined): string {
  const v = (value ?? '1mb').trim();
  if (!v) throw new Error('BODY_LIMIT must be a non-empty string');
  return v;
}

function asCorsOrigins(value: string | undefined): string[] {
  const v = (value ?? '').trim();
  if (!v) return [];
  return v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export type EnvConfig = {
  appEnv: AppEnv;
  isProd: boolean;
  serviceName: string;
  port: number;
  bodyLimit: string;
  corsOrigins: string[];

  // Invoicing
  invoicePrefix: string;
  defaultCountry: string;
  defaultCurrency: string;
  allowInvoiceVoid: boolean;

  // Tax configuration (MVP defaults; can be made outlet-configurable later)
  taxRegime: 'VAT' | 'GST';
  vatRatePercent: string;
  vatPriceIncludesTax: boolean;
  gstRatePercent: string;
  gstPlaceOfSupply: 'INTRA' | 'INTER';

  // Downstream services
  orderServiceUrl?: string;
  auditServiceUrl?: string;
  auditInternalToken?: string;
};

function asBool(value: string | undefined, defaultValue: boolean): boolean {
  const v = (value ?? '').trim().toLowerCase();
  if (!v) return defaultValue;
  if (v === 'true' || v === '1' || v === 'yes') return true;
  if (v === 'false' || v === '0' || v === 'no') return false;
  throw new Error('Invalid boolean env value');
}

function asNonEmptyString(value: string | undefined, fallback: string, label: string): string {
  const v = (value ?? fallback).trim();
  if (!v) throw new Error(`${label} must be non-empty`);
  return v;
}

function asTaxRegime(value: string | undefined): 'VAT' | 'GST' {
  const v = (value ?? 'VAT').trim().toUpperCase();
  if (v === 'VAT' || v === 'GST') return v;
  throw new Error('TAX_REGIME must be VAT or GST');
}

function asPlaceOfSupply(value: string | undefined): 'INTRA' | 'INTER' {
  const v = (value ?? 'INTRA').trim().toUpperCase();
  if (v === 'INTRA' || v === 'INTER') return v;
  throw new Error('GST_PLACE_OF_SUPPLY must be INTRA or INTER');
}

export function getEnvConfig(): EnvConfig {
  const appEnv = asAppEnv(process.env.APP_ENV ?? process.env.NODE_ENV);

  const orderServiceUrl = process.env.ORDER_SERVICE_URL?.trim();
  const auditServiceUrl = process.env.AUDIT_SERVICE_URL?.trim();
  const auditInternalToken = process.env.AUDIT_INTERNAL_TOKEN?.trim();

  return {
    appEnv,
    isProd: appEnv === 'production',
    serviceName: process.env.SERVICE_NAME ?? 'invoicing-tax-service',
    port: asPort(process.env.PORT),
    bodyLimit: asBodyLimit(process.env.BODY_LIMIT),
    corsOrigins: asCorsOrigins(process.env.CORS_ORIGINS),

    invoicePrefix: asNonEmptyString(process.env.INVOICE_PREFIX, 'INV-', 'INVOICE_PREFIX'),
    defaultCountry: asNonEmptyString(process.env.DEFAULT_COUNTRY, 'SA', 'DEFAULT_COUNTRY'),
    defaultCurrency: asNonEmptyString(process.env.DEFAULT_CURRENCY, 'SAR', 'DEFAULT_CURRENCY'),
    allowInvoiceVoid: asBool(process.env.ALLOW_INVOICE_VOID, true),

    taxRegime: asTaxRegime(process.env.TAX_REGIME),
    vatRatePercent: asNonEmptyString(process.env.VAT_RATE_PERCENT, '5.00', 'VAT_RATE_PERCENT'),
    vatPriceIncludesTax: asBool(process.env.VAT_PRICE_INCLUDES_TAX, false),
    gstRatePercent: asNonEmptyString(process.env.GST_RATE_PERCENT, '18.00', 'GST_RATE_PERCENT'),
    gstPlaceOfSupply: asPlaceOfSupply(process.env.GST_PLACE_OF_SUPPLY),

    ...(orderServiceUrl ? { orderServiceUrl } : {}),
    ...(auditServiceUrl ? { auditServiceUrl } : {}),
    ...(auditInternalToken ? { auditInternalToken } : {}),
  };
}
