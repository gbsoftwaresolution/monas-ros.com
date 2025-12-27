import type { DatabaseService } from '../../database/database.service.js';

export type CatalogDbClient = Pick<
  DatabaseService,
  | 'item'
  | 'modifierGroup'
  | 'modifier'
  | 'combo'
  | 'comboItem'
  | 'menu'
  | 'menuSection'
  | 'menuItem'
  | 'menuVersion'
  | 'translation'
>;
