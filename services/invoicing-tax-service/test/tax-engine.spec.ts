import { describe, it, expect } from '@jest/globals';

import { calculateTaxes } from '../src/tax/tax-engine.js';

describe('tax-engine', () => {
  it('VAT exclusive computes line tax and totals deterministically', () => {
    const out = calculateTaxes({
      currency: 'SAR',
      minorUnit: 2,
      regime: { country: 'SA', mode: 'VAT', vat: { ratePercent: '15', priceIncludesTax: false } },
      lines: [
        { lineId: 'l1', qty: '1', unitPrice: '100.00' },
        { lineId: 'l2', qty: '2', unitPrice: '10.00' },
      ],
    });

    expect(out.subtotalMinor).toBe('12000');
    expect(out.taxTotalMinor).toBe('1800');
    expect(out.grandTotalMinor).toBe('13800');

    const vat = out.invoiceTaxLines.find((t) => t.component === 'VAT');
    expect(vat?.taxMinor).toBe('1800');
  });

  it('VAT inclusive derives net from gross and preserves gross', () => {
    const out = calculateTaxes({
      currency: 'SAR',
      minorUnit: 2,
      regime: { country: 'SA', mode: 'VAT', vat: { ratePercent: '15', priceIncludesTax: true } },
      lines: [{ lineId: 'l1', qty: '1', unitPrice: '115.00' }],
    });

    // gross stays 115.00
    expect(out.lines[0]?.grossMinor).toBe('11500');

    // net = 115 / 1.15 = 100.00
    expect(out.lines[0]?.netMinor).toBe('10000');
    expect(out.lines[0]?.taxMinor).toBe('1500');

    expect(out.subtotalMinor).toBe('10000');
    expect(out.taxTotalMinor).toBe('1500');
    expect(out.grandTotalMinor).toBe('11500');
  });

  it('GST intra-state splits into CGST and SGST', () => {
    const out = calculateTaxes({
      currency: 'INR',
      minorUnit: 2,
      regime: { country: 'IN', mode: 'GST', gst: { ratePercent: '18', placeOfSupply: 'INTRA' } },
      lines: [{ lineId: 'l1', qty: '1', unitPrice: '100.00' }],
    });

    // 18% of 100.00 = 18.00 split as 9.00 + 9.00
    expect(out.taxTotalMinor).toBe('1800');

    const cgst = out.invoiceTaxLines.find((t) => t.component === 'CGST');
    const sgst = out.invoiceTaxLines.find((t) => t.component === 'SGST');

    expect(cgst?.taxMinor).toBe('900');
    expect(sgst?.taxMinor).toBe('900');
  });

  it('GST inter-state uses IGST only', () => {
    const out = calculateTaxes({
      currency: 'INR',
      minorUnit: 2,
      regime: { country: 'IN', mode: 'GST', gst: { ratePercent: '18', placeOfSupply: 'INTER' } },
      lines: [{ lineId: 'l1', qty: '1', unitPrice: '100.00' }],
    });

    expect(out.taxTotalMinor).toBe('1800');
    const igst = out.invoiceTaxLines.find((t) => t.component === 'IGST');
    expect(igst?.taxMinor).toBe('1800');
    expect(out.invoiceTaxLines.some((t) => t.component === 'CGST')).toBe(false);
  });

  it('exempt line produces zero tax', () => {
    const out = calculateTaxes({
      currency: 'SAR',
      minorUnit: 2,
      regime: { country: 'SA', mode: 'VAT', vat: { ratePercent: '15', priceIncludesTax: false } },
      lines: [{ lineId: 'l1', qty: '1', unitPrice: '100.00', isExempt: true }],
    });

    expect(out.taxTotalMinor).toBe('0');
    expect(out.invoiceTaxLines.length).toBe(0);
  });

  it('rounds deterministically at line level', () => {
    // 0.01 * 5% = 0.0005 -> rounds to 0.00 at minor units
    const out = calculateTaxes({
      currency: 'SAR',
      minorUnit: 2,
      regime: { country: 'SA', mode: 'VAT', vat: { ratePercent: '5', priceIncludesTax: false } },
      lines: [{ lineId: 'l1', qty: '1', unitPrice: '0.01' }],
    });

    expect(out.taxTotalMinor).toBe('0');
    expect(out.grandTotalMinor).toBe('1');
  });
});
