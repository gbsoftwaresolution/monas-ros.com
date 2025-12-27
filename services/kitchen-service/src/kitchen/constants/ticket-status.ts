import type { KitchenTicketItemStatus, KitchenTicketStatus } from '../../generated/prisma/index.js';

export const KITCHEN_TICKET_STATUS = {
  NEW: 'NEW',
  IN_PROGRESS: 'IN_PROGRESS',
  READY: 'READY',
  COMPLETED: 'COMPLETED',
  CANCELED: 'CANCELED',
} as const satisfies Record<KitchenTicketStatus, KitchenTicketStatus>;

export const KITCHEN_TICKET_ITEM_STATUS = {
  QUEUED: 'QUEUED',
  COOKING: 'COOKING',
  READY: 'READY',
  SERVED: 'SERVED',
} as const satisfies Record<KitchenTicketItemStatus, KitchenTicketItemStatus>;
