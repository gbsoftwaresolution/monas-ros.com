import { getCorrelationId, createLogger } from '@monas-ros/observability';

import type {
  CurrencyMinorUnit,
  TaxBreakdownLine,
  TaxComponent,
  TaxEngineLineInput,
  TaxEngineLineResult,
  TaxEngineResult,
  TaxRegime,
} from './tax.types.js';

type Logger = ReturnType<typeof createLogger>;

function pow10(n: number): bigint {
  let out = 1n;
  for (let i = 0; i < n; i += 1) out *= 10n;
  return out;
}

function assertNonEmpty(value: string, label: string): void {
  if (!value.trim()) throw new Error(`${label} must be non-empty`);
}

function parseUnsignedDecimalToScaledInt(input: string, scale: number): bigint {
  assertNonEmpty(input, 'decimal');

  const s = input.trim();
  if (!/^[0-9]+(\.[0-9]+)?$/.test(s)) throw new Error(`Invalid decimal: ${input}`);

  const [whole, frac = ''] = s.split('.');
  const fracPadded = (frac + '0'.repeat(scale)).slice(0, scale);
  const combined = `${whole}${fracPadded}`;
  return BigInt(combined);
}

function parseMoneyToMinorUnits(amount: string, minorUnit: CurrencyMinorUnit): bigint {
  return parseUnsignedDecimalToScaledInt(amount, minorUnit);
}

function parseQtyToScaledInt(qty: string, qtyScale: number): bigint {
  return parseUnsignedDecimalToScaledInt(qty, qtyScale);
}

function parsePercentToBasisPoints(percent: string): bigint {
  // basis points: percent * 100
  return parseUnsignedDecimalToScaledInt(percent, 2);
}

function roundDivHalfUp(numerator: bigint, denominator: bigint): bigint {
  if (denominator === 0n) throw new Error('Division by zero');
  if (numerator < 0n || denominator < 0n) throw new Error('Negative values not supported');

  const q = numerator / denominator;
  const r = numerator % denominator;
  // Half-up: if r/den >= 0.5 -> round up.
  return r * 2n >= denominator ? q + 1n : q;
}

function addMoney(a: bigint, b: bigint): bigint {
  return a + b;
}

function toStringMoneyMinor(v: bigint): string {
  return v.toString();
}

function sumMinor(values: bigint[]): bigint {
  return values.reduce((acc, v) => addMoney(acc, v), 0n);
}

function normalizeBool(v: boolean | undefined): boolean {
  return v === true;
}

function buildTaxLine(input: {
  taxType: 'VAT' | 'GST';
  component: TaxComponent;
  rateBasisPoints: bigint;
  taxableMinor: bigint;
  taxMinor: bigint;
}): TaxBreakdownLine {
  return {
    taxType: input.taxType,
    component: input.component,
    rateBasisPoints: Number(input.rateBasisPoints),
    taxableMinor: toStringMoneyMinor(input.taxableMinor),
    taxMinor: toStringMoneyMinor(input.taxMinor),
  };
}

function mergeTaxLines(lines: Array<{ key: string; line: TaxBreakdownLine }>): TaxBreakdownLine[] {
  const map = new Map<string, { base: TaxBreakdownLine; taxable: bigint; tax: bigint }>();

  for (const { key, line } of lines) {
    const taxable = BigInt(line.taxableMinor);
    const tax = BigInt(line.taxMinor);

    const existing = map.get(key);
    if (!existing) {
      map.set(key, { base: line, taxable, tax });
      continue;
    }

    existing.taxable += taxable;
    existing.tax += tax;
  }

  return Array.from(map.values()).map((v) => ({
    ...v.base,
    taxableMinor: v.taxable.toString(),
    taxMinor: v.tax.toString(),
  }));
}

export function calculateTaxes(input: {
  currency: string;
  minorUnit: CurrencyMinorUnit;
  regime: TaxRegime;
  lines: TaxEngineLineInput[];
  qtyScale?: number;
  logger?: Logger;
}): TaxEngineResult {
  const qtyScale = input.qtyScale ?? 3;
  const logger = input.logger;

  try {
    const currency = input.currency;
    assertNonEmpty(currency, 'currency');

    const minorUnit = input.minorUnit;

    const lineResults: TaxEngineLineResult[] = [];
    const invoiceTaxLineParts: Array<{ key: string; line: TaxBreakdownLine }> = [];

    for (const line of input.lines) {
      const qtyScaled = parseQtyToScaledInt(line.qty, qtyScale);
      const unitPriceMinor = parseMoneyToMinorUnits(line.unitPrice, minorUnit);

      const isExempt = normalizeBool(line.isExempt);
      const isZeroRated = normalizeBool(line.isZeroRated);

      const lineBaseMinor = roundDivHalfUp(unitPriceMinor * qtyScaled, pow10(qtyScale));

      let netMinor = lineBaseMinor;
      let taxMinor = 0n;
      let grossMinor = lineBaseMinor;
      let breakdown: TaxBreakdownLine[] = [];

      if (!(isExempt || isZeroRated)) {
        if (input.regime.mode === 'VAT') {
          const rateBp = parsePercentToBasisPoints(input.regime.vat.ratePercent);

          if (input.regime.vat.priceIncludesTax) {
            grossMinor = lineBaseMinor;
            const denom = 10000n + rateBp;
            netMinor = roundDivHalfUp(grossMinor * 10000n, denom);
            taxMinor = grossMinor - netMinor;
          } else {
            netMinor = lineBaseMinor;
            taxMinor = roundDivHalfUp(netMinor * rateBp, 10000n);
            grossMinor = netMinor + taxMinor;
          }

          if (taxMinor > 0n) {
            breakdown = [
              buildTaxLine({
                taxType: 'VAT',
                component: 'VAT',
                rateBasisPoints: rateBp,
                taxableMinor: netMinor,
                taxMinor,
              }),
            ];
          }
        } else {
          const totalRateBp = parsePercentToBasisPoints(input.regime.gst.ratePercent);

          // GST amounts are computed on net.
          netMinor = lineBaseMinor;

          if (input.regime.gst.placeOfSupply === 'INTER') {
            taxMinor = roundDivHalfUp(netMinor * totalRateBp, 10000n);
            grossMinor = netMinor + taxMinor;

            if (taxMinor > 0n) {
              breakdown = [
                buildTaxLine({
                  taxType: 'GST',
                  component: 'IGST',
                  rateBasisPoints: totalRateBp,
                  taxableMinor: netMinor,
                  taxMinor,
                }),
              ];
            }
          } else {
            // Split into CGST/SGST; keep sum deterministic.
            const cgstBp = totalRateBp / 2n;
            const sgstBp = totalRateBp - cgstBp;

            const cgstTax = roundDivHalfUp(netMinor * cgstBp, 10000n);
            const sgstTax = roundDivHalfUp(netMinor * sgstBp, 10000n);

            taxMinor = cgstTax + sgstTax;
            grossMinor = netMinor + taxMinor;

            breakdown = [];
            if (cgstTax > 0n) {
              breakdown.push(
                buildTaxLine({
                  taxType: 'GST',
                  component: 'CGST',
                  rateBasisPoints: cgstBp,
                  taxableMinor: netMinor,
                  taxMinor: cgstTax,
                }),
              );
            }
            if (sgstTax > 0n) {
              breakdown.push(
                buildTaxLine({
                  taxType: 'GST',
                  component: 'SGST',
                  rateBasisPoints: sgstBp,
                  taxableMinor: netMinor,
                  taxMinor: sgstTax,
                }),
              );
            }
          }
        }
      }

      for (const b of breakdown) {
        const key = `${b.taxType}:${b.component}:${b.rateBasisPoints}`;
        invoiceTaxLineParts.push({ key, line: b });
      }

      lineResults.push({
        lineId: line.lineId,
        qtyScaled: qtyScaled.toString(),
        unitPriceMinor: unitPriceMinor.toString(),
        netMinor: netMinor.toString(),
        taxMinor: taxMinor.toString(),
        grossMinor: grossMinor.toString(),
        breakdown,
      });
    }

    const subtotalMinor = sumMinor(lineResults.map((l) => BigInt(l.netMinor)));
    const taxTotalMinor = sumMinor(lineResults.map((l) => BigInt(l.taxMinor)));
    const grandTotalMinor = sumMinor(lineResults.map((l) => BigInt(l.grossMinor)));

    const invoiceTaxLines = mergeTaxLines(invoiceTaxLineParts);

    return {
      currency,
      minorUnit,
      subtotalMinor: subtotalMinor.toString(),
      taxTotalMinor: taxTotalMinor.toString(),
      grandTotalMinor: grandTotalMinor.toString(),
      lines: lineResults,
      invoiceTaxLines,
    };
  } catch (err) {
    const correlationId = getCorrelationId();
    logger?.error('tax.calculation.error', {
      correlationId,
      error:
        err instanceof Error
          ? { name: err.name, message: err.message }
          : { name: 'Error', message: 'Unknown error' },
    });
    throw err;
  }
}
