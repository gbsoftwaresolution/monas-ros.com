import { Injectable } from '@nestjs/common';

import type { SourceOrder } from '../reporting/aggregators/orders.aggregator.js';
import type { SourcePayment } from '../reporting/aggregators/payments.aggregator.js';
import type { SourceTaxLine } from '../reporting/aggregators/invoices.aggregator.js';
import type { SourceKitchenTicket } from '../reporting/aggregators/kitchen.aggregator.js';

export const REPORTING_SOURCE_DATA_PROVIDER = Symbol('REPORTING_SOURCE_DATA_PROVIDER');

export type SourceQuery = {
  tenantId: string;
  outletId: string;
  businessDate: Date;
};

export interface ReportingSourceDataProvider {
  getOrdersForBusinessDate(query: SourceQuery): Promise<SourceOrder[]>;
  getTaxLinesForBusinessDate(query: SourceQuery): Promise<SourceTaxLine[]>;
  getPaymentsForBusinessDate(query: SourceQuery): Promise<SourcePayment[]>;
  getKitchenTicketsForBusinessDate(query: SourceQuery): Promise<SourceKitchenTicket[]>;
}

@Injectable()
export class NullReportingSourceDataProvider implements ReportingSourceDataProvider {
  async getOrdersForBusinessDate(): Promise<SourceOrder[]> {
    return [];
  }

  async getTaxLinesForBusinessDate(): Promise<SourceTaxLine[]> {
    return [];
  }

  async getPaymentsForBusinessDate(): Promise<SourcePayment[]> {
    return [];
  }

  async getKitchenTicketsForBusinessDate(): Promise<SourceKitchenTicket[]> {
    return [];
  }
}
