import { Injectable, NotFoundException } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class KitchenTicketItemsRepository {
  constructor(private readonly db: DatabaseService) {}

  async findById(input: {
    tenantId: string;
    outletId: string;
    ticketId: string;
    id: string;
  }): Promise<Record<string, unknown> | null> {
    return await this.db.kitchenTicketItem.findFirst({
      where: {
        id: input.id,
        ticketId: input.ticketId,
        tenantId: input.tenantId,
        outletId: input.outletId,
      },
    });
  }

  async listByTicket(input: {
    tenantId: string;
    outletId: string;
    ticketId: string;
  }): Promise<Array<Record<string, unknown>>> {
    return await this.db.kitchenTicketItem.findMany({
      where: { tenantId: input.tenantId, outletId: input.outletId, ticketId: input.ticketId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async updateStatus(input: {
    tenantId: string;
    outletId: string;
    ticketId: string;
    id: string;
    status: 'QUEUED' | 'COOKING' | 'READY' | 'SERVED';
  }): Promise<Record<string, unknown>> {
    const found = await this.db.kitchenTicketItem.findFirst({
      where: {
        id: input.id,
        ticketId: input.ticketId,
        tenantId: input.tenantId,
        outletId: input.outletId,
      },
    });
    if (!found) throw new NotFoundException('Kitchen ticket item not found');

    return await this.db.kitchenTicketItem.update({
      where: { id: input.id },
      data: { status: input.status },
    });
  }
}
