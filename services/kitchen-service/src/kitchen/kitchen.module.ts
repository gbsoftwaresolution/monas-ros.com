import { Module } from '@nestjs/common';

import { PermissionGuard } from './guards/permission.guard.js';
import { InternalGuard } from './guards/internal.guard.js';

import { TicketController } from './controllers/ticket.controller.js';

import { KitchenStationsRepository } from './repositories/kitchen-stations.repository.js';
import { KitchenTicketsRepository } from './repositories/kitchen-tickets.repository.js';
import { KitchenTicketItemsRepository } from './repositories/kitchen-ticket-items.repository.js';

import { TicketService } from './services/ticket.service.js';

@Module({
  controllers: [TicketController],
  providers: [
    PermissionGuard,
    InternalGuard,
    KitchenStationsRepository,
    KitchenTicketsRepository,
    KitchenTicketItemsRepository,
    TicketService,
  ],
})
export class KitchenModule {}
