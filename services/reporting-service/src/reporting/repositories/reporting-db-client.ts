import type { DatabaseService } from '../../database/database.service.js';

export type ReportingDbClient = Pick<
  DatabaseService,
  'dailySalesSummary' | 'itemSalesSummary' | 'taxSummary' | 'paymentSummary' | 'kitchenKpiSummary'
>;
