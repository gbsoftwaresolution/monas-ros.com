import type { DatabaseService } from '../../database/database.service.js';

export type PricingDbClient = Pick<DatabaseService, 'priceBook' | 'priceBookItem'>;
