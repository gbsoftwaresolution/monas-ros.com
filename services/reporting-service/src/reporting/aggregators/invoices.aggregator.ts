import type { SalesChannel, TaxType } from '../../generated/prisma/index.js';

export type SourceTaxLine = {
  channel: SalesChannel;
  taxType: TaxType;
  taxRate: string;
  taxableAmount: number;
  taxAmount: number;
};

export type TaxSummaryRow = {
  channel: SalesChannel;
  taxType: TaxType;
  taxRate: string;
  taxableAmount: number;
  taxAmount: number;
};

export function aggregateTax(input: { taxLines: SourceTaxLine[] }): TaxSummaryRow[] {
  const byKey = new Map<string, TaxSummaryRow>();

  for (const line of input.taxLines) {
    const key = `${line.channel}|${line.taxType}|${line.taxRate}`;
    const current = byKey.get(key) ?? {
      channel: line.channel,
      taxType: line.taxType,
      taxRate: line.taxRate,
      taxableAmount: 0,
      taxAmount: 0,
    };

    current.taxableAmount += line.taxableAmount;
    current.taxAmount += line.taxAmount;

    byKey.set(key, current);
  }

  return Array.from(byKey.values());
}
