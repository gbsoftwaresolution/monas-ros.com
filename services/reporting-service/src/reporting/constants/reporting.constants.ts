import { SalesChannel, TaxType } from '../../generated/prisma/index.js';

export const REPORTING_CHANNELS: readonly SalesChannel[] = [SalesChannel.POS, SalesChannel.ONLINE, SalesChannel.KIOSK];

export const REPORTING_TAX_TYPES: readonly TaxType[] = [TaxType.VAT, TaxType.GST];
