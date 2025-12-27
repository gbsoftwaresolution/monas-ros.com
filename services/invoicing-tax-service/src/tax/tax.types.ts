export type CurrencyMinorUnit = 0 | 2 | 3;

export type TaxRegime =
  | {
      country: string;
      mode: 'VAT';
      vat: {
        ratePercent: string;
        priceIncludesTax: boolean;
      };
    }
  | {
      country: string;
      mode: 'GST';
      gst: {
        ratePercent: string;
        placeOfSupply: 'INTRA' | 'INTER';
      };
    };

export type TaxEngineLineInput = {
  lineId: string;
  qty: string;
  unitPrice: string;
  isExempt?: boolean;
  isZeroRated?: boolean;
};

export type TaxComponent = 'VAT' | 'CGST' | 'SGST' | 'IGST';

export type TaxBreakdownLine = {
  taxType: 'VAT' | 'GST';
  component: TaxComponent;
  rateBasisPoints: number;
  taxableMinor: string;
  taxMinor: string;
};

export type TaxEngineLineResult = {
  lineId: string;
  qtyScaled: string;
  unitPriceMinor: string;
  netMinor: string;
  taxMinor: string;
  grossMinor: string;
  breakdown: TaxBreakdownLine[];
};

export type TaxEngineResult = {
  currency: string;
  minorUnit: CurrencyMinorUnit;
  subtotalMinor: string;
  taxTotalMinor: string;
  grandTotalMinor: string;
  lines: TaxEngineLineResult[];
  invoiceTaxLines: TaxBreakdownLine[];
};
