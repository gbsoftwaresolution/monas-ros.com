export const TAX_TYPES = ['VAT', 'GST'] as const;

export type TaxType = (typeof TAX_TYPES)[number];
