import { Injectable, NotFoundException } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

export type KitchenTicketBundle = {
  ticket: Record<string, unknown>;
  items: Array<Record<string, unknown>>;
};

@Injectable()
export class KitchenTicketsRepository {
  constructor(private readonly db: DatabaseService) {}

  async findByOrderId(input: {
    tenantId: string;
    outletId: string;
    orderId: string;
  }): Promise<KitchenTicketBundle | null> {
    const ticket = await this.db.kitchenTicket.findFirst({
      where: { tenantId: input.tenantId, outletId: input.outletId, orderId: input.orderId },
    });
    if (!ticket) return null;

    const items = await this.db.kitchenTicketItem.findMany({
      where: { ticketId: ticket.id, tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { sortOrder: 'asc' },
    });

    return { ticket, items };
  }

  async create(input: {
    tenantId: string;
    outletId: string;
    orderId: string;
    orderNumberSnapshot?: string | null;
    notes?: string | null;
    stationId?: string | null;
    items: Array<{
      itemId: string;
      itemNameSnapshot: string;
      qty: number;
      modifiersSnapshot?: unknown;
      sortOrder?: number;
    }>;
  }): Promise<KitchenTicketBundle> {
    return await this.db.$transaction(async (tx) => {
      const ticket = await tx.kitchenTicket.create({
        data: {
          tenantId: input.tenantId,
          outletId: input.outletId,
          orderId: input.orderId,
          orderNumberSnapshot: input.orderNumberSnapshot ?? null,
          notes: input.notes ?? null,
          stationId: input.stationId ?? null,
          status: 'NEW',
        },
      });

      if (input.items.length) {
        await tx.kitchenTicketItem.createMany({
          data: input.items.map((it, index) => ({
            tenantId: input.tenantId,
            outletId: input.outletId,
            ticketId: ticket.id,
            itemId: it.itemId,
            itemNameSnapshot: it.itemNameSnapshot,
            qty: it.qty,
            ...(it.modifiersSnapshot === undefined || it.modifiersSnapshot === null
              ? {}
              : { modifiersSnapshot: it.modifiersSnapshot }),
            status: 'QUEUED',
            sortOrder: it.sortOrder ?? index,
          })),
        });
      }

      const items = await tx.kitchenTicketItem.findMany({
        where: { ticketId: ticket.id, tenantId: input.tenantId, outletId: input.outletId },
        orderBy: { sortOrder: 'asc' },
      });

      return { ticket, items };
    });
  }

  async findById(input: {
    id: string;
    tenantId: string;
    outletId: string;
  }): Promise<KitchenTicketBundle | null> {
    const ticket = await this.db.kitchenTicket.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
    if (!ticket) return null;

    const items = await this.db.kitchenTicketItem.findMany({
      where: { ticketId: ticket.id, tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { sortOrder: 'asc' },
    });

    return { ticket, items };
  }

  async requireById(input: {
    id: string;
    tenantId: string;
    outletId: string;
  }): Promise<KitchenTicketBundle> {
    const found = await this.findById(input);
    if (!found) throw new NotFoundException('Kitchen ticket not found');
    return found;
  }

  async list(input: {
    tenantId: string;
    outletId: string;
    stationId?: string;
    status?: 'NEW' | 'IN_PROGRESS' | 'READY' | 'COMPLETED' | 'CANCELED';
    activeOnly?: boolean;
    limit?: number;
  }): Promise<Array<Record<string, unknown>>> {
    const limit = Math.min(Math.max(input.limit ?? 50, 1), 200);

    const activeStatuses: Array<'NEW' | 'IN_PROGRESS' | 'READY'> = ['NEW', 'IN_PROGRESS', 'READY'];

    return await this.db.kitchenTicket.findMany({
      where: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        ...(input.stationId ? { stationId: input.stationId } : {}),
        ...(input.status
          ? { status: input.status }
          : input.activeOnly
            ? { status: { in: activeStatuses } }
            : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async updateStatus(input: {
    id: string;
    tenantId: string;
    outletId: string;
    status: 'NEW' | 'IN_PROGRESS' | 'READY' | 'COMPLETED' | 'CANCELED';
  }): Promise<Record<string, unknown>> {
    const found = await this.db.kitchenTicket.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
    if (!found) throw new NotFoundException('Kitchen ticket not found');

    const now = new Date();
    const data: Record<string, unknown> = { status: input.status };

    if (input.status === 'IN_PROGRESS' && !found.startedAt) data.startedAt = now;
    if (input.status === 'READY' && !found.readyAt) data.readyAt = now;
    if (input.status === 'COMPLETED' && !found.completedAt) data.completedAt = now;
    if (input.status === 'CANCELED' && !found.canceledAt) data.canceledAt = now;

    return await this.db.kitchenTicket.update({
      where: { id: input.id },
      data,
    });
  }
}
