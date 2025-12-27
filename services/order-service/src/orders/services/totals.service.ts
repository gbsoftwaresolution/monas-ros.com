import { Injectable } from '@nestjs/common';

import type { OrderDiscountType } from '../../generated/prisma/index.js';

function parseMoneyToCents(value: string): bigint {
  const trimmed = value.trim();
  if (!trimmed) return 0n;

  // Accept: "123", "123.4", "123.45" (optionally with leading '-')
  const m = /^(-)?(\d+)(?:\.(\d{1,2}))?$/.exec(trimmed);
  if (!m) throw new Error('Invalid money');

  const sign = m[1] ? -1n : 1n;
  const whole = BigInt(m[2] ?? '0');
  const fracRaw = m[3] ?? '';
  const frac = BigInt((fracRaw + '00').slice(0, 2));
  return sign * (whole * 100n + frac);
}

function formatCents(cents: bigint): string {
  const sign = cents < 0n ? '-' : '';
  const abs = cents < 0n ? -cents : cents;
  const whole = abs / 100n;
  const frac = abs % 100n;
  return `${sign}${whole.toString()}.${frac.toString().padStart(2, '0')}`;
}

function parsePercentToBps(value: string): bigint {
  // percent to basis points (1% = 100 bps). Accept up to 2 decimals.
  const trimmed = value.trim();
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(trimmed);
  if (!m) throw new Error('Invalid percent');
  const whole = BigInt(m[1] ?? '0');
  const fracRaw = m[2] ?? '';
  const frac = BigInt((fracRaw + '00').slice(0, 2));
  return whole * 100n + frac;
}

export type TotalsInputLine = {
  qty: number;
  unitPriceSnapshot: string;
};

export type TotalsInputModifier = {
  qty: number;
  unitPriceSnapshot: string;
};

export type TotalsInputDiscount = {
  type: OrderDiscountType;
  value: string;
};

export type TotalsResult = {
  subtotal: string;
  discountsTotal: string;
  taxTotal: string;
  grandTotal: string;
  discountAmountsApplied: string[];
};

@Injectable()
export class TotalsService {
  compute(input: {
    lines: TotalsInputLine[];
    modifiers: TotalsInputModifier[];
    discounts: TotalsInputDiscount[];
  }): TotalsResult {
    const lineSubtotalCents = input.lines.reduce((acc, l) => {
      const unit = parseMoneyToCents(l.unitPriceSnapshot);
      return acc + unit * BigInt(l.qty);
    }, 0n);

    const modifierSubtotalCents = input.modifiers.reduce((acc, m) => {
      const unit = parseMoneyToCents(m.unitPriceSnapshot);
      return acc + unit * BigInt(m.qty);
    }, 0n);

    const subtotalCents = lineSubtotalCents + modifierSubtotalCents;

    let remainingBase = subtotalCents;
    const applied: string[] = [];
    let discountsTotal = 0n;

    for (const d of input.discounts) {
      let appliedCents = 0n;

      if (remainingBase <= 0n) {
        applied.push(formatCents(0n));
        continue;
      }

      if (d.type === 'AMOUNT') {
        const raw = parseMoneyToCents(d.value);
        const amt = raw < 0n ? 0n : raw;
        appliedCents = amt > remainingBase ? remainingBase : amt;
      } else {
        const bps = parsePercentToBps(d.value);
        const pct = bps > 10000n ? 10000n : bps;
        appliedCents = (remainingBase * pct) / 10000n;
      }

      remainingBase -= appliedCents;
      discountsTotal += appliedCents;
      applied.push(formatCents(appliedCents));
    }

    const taxTotal = 0n;
    const grandTotal = subtotalCents - discountsTotal + taxTotal;

    return {
      subtotal: formatCents(subtotalCents),
      discountsTotal: formatCents(discountsTotal),
      taxTotal: formatCents(taxTotal),
      grandTotal: formatCents(grandTotal < 0n ? 0n : grandTotal),
      discountAmountsApplied: applied,
    };
  }
}
