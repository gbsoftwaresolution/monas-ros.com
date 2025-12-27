import type { SalesChannel } from '../../generated/prisma/index.js';

export type SourcePayment = {
  channel: SalesChannel;
  provider: string;
  method: string;
  capturedAmount: number;
  refundedAmount: number;
};

export type PaymentSummaryRow = {
  channel: SalesChannel;
  provider: string;
  method: string;
  capturedAmount: number;
  refundedAmount: number;
};

export function aggregatePayments(input: { payments: SourcePayment[] }): PaymentSummaryRow[] {
  const byKey = new Map<string, PaymentSummaryRow>();

  for (const p of input.payments) {
    const key = `${p.channel}|${p.provider}|${p.method}`;
    const current = byKey.get(key) ?? {
      channel: p.channel,
      provider: p.provider,
      method: p.method,
      capturedAmount: 0,
      refundedAmount: 0,
    };

    current.capturedAmount += p.capturedAmount;
    current.refundedAmount += p.refundedAmount;

    byKey.set(key, current);
  }

  return Array.from(byKey.values());
}
