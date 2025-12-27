import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { createLogger } from '@monas-ros/observability';

import type { AuthContext, RequestWithContext } from '../../common/request-context.js';

import { KitchenTicketsRepository } from '../repositories/kitchen-tickets.repository.js';
import { KitchenTicketItemsRepository } from '../repositories/kitchen-ticket-items.repository.js';

import type { CreateTicketFromOrderDto, ListTicketsQueryDto } from '../dto/tickets.dto.js';

type ActorScope = { tenantId: string; outletId: string; actor: AuthContext };

function requireScopeForKitchenRead(req: RequestWithContext): ActorScope {
  const actor = req.context?.auth;
  if (!actor) throw new UnauthorizedException('Missing auth context');
  if (!actor.tenantId) throw new UnauthorizedException('Missing tenant scope');

  const outletIds = actor.outletIds ?? [];
  if (outletIds.length !== 1) throw new UnauthorizedException('Exactly one outlet scope required');

  return { tenantId: actor.tenantId, outletId: outletIds[0]!, actor };
}

function resolveScopeForInternalOrBearer(
  req: RequestWithContext,
  dto: { tenantId: string; outletId: string },
): ActorScope {
  const actor = req.context?.auth;
  if (!actor) throw new UnauthorizedException('Missing auth context');

  // If bearer JWT provided a strict outlet scope, enforce it.
  if (actor.tenantId && Array.isArray(actor.outletIds) && actor.outletIds.length === 1) {
    const tenantId = actor.tenantId;
    const outletId = actor.outletIds[0]!;

    if (dto.tenantId !== tenantId || dto.outletId !== outletId) {
      throw new ConflictException('Scope mismatch');
    }

    return { tenantId, outletId, actor };
  }

  // Otherwise (internal-token path), trust the DTO scope.
  if (!dto.tenantId || !dto.outletId) throw new UnauthorizedException('Missing scope');
  return { tenantId: dto.tenantId, outletId: dto.outletId, actor };
}

const ticketTransitions: Record<string, Set<string>> = {
  NEW: new Set(['IN_PROGRESS', 'CANCELED']),
  IN_PROGRESS: new Set(['READY', 'CANCELED']),
  READY: new Set(['COMPLETED', 'CANCELED']),
  COMPLETED: new Set(),
  CANCELED: new Set(),
};

const itemTransitions: Record<string, Set<string>> = {
  QUEUED: new Set(['COOKING']),
  COOKING: new Set(['READY']),
  READY: new Set(['SERVED']),
  SERVED: new Set(),
};

@Injectable()
export class TicketService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'kitchen-service',
  });

  constructor(
    private readonly tickets: KitchenTicketsRepository,
    private readonly items: KitchenTicketItemsRepository,
  ) {}

  async createFromOrder(input: { dto: CreateTicketFromOrderDto; req: RequestWithContext }) {
    const scope = resolveScopeForInternalOrBearer(input.req, {
      tenantId: input.dto.tenantId,
      outletId: input.dto.outletId,
    });

    if (input.dto.orderStatus !== 'PLACED' && input.dto.orderStatus !== 'PAID') {
      this.logger.warn('kitchen_ticket.invalid_order_status', {
        tenantId: scope.tenantId,
        outletId: scope.outletId,
        orderId: input.dto.orderId,
        orderStatus: input.dto.orderStatus,
      });
      throw new ConflictException('Order status not eligible for ticket creation');
    }

    if (!Array.isArray(input.dto.items) || input.dto.items.length === 0) {
      throw new BadRequestException('Order must have at least one item');
    }

    const existing = await this.tickets.findByOrderId({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      orderId: input.dto.orderId,
    });
    if (existing) return existing;

    const created = await this.tickets.create({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      orderId: input.dto.orderId,
      orderNumberSnapshot: input.dto.orderNumberSnapshot ?? null,
      notes: input.dto.notes ?? null,
      stationId: input.dto.stationId ?? null,
      items: input.dto.items.map((it) => ({
        itemId: it.itemId,
        itemNameSnapshot: it.itemNameSnapshot,
        qty: it.qty,
        ...(it.modifiersSnapshot === undefined ? {} : { modifiersSnapshot: it.modifiersSnapshot }),
        ...(it.sortOrder === undefined ? {} : { sortOrder: it.sortOrder }),
      })),
    });

    this.logger.info('kitchen_ticket.created', {
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      ticketId: (created.ticket as { id?: string }).id,
      orderId: input.dto.orderId,
      itemCount: created.items.length,
    });

    return created;
  }

  async list(input: { query: ListTicketsQueryDto; req: RequestWithContext }) {
    const scope = requireScopeForKitchenRead(input.req);

    const tickets = await this.tickets.list({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      ...(input.query.stationId ? { stationId: input.query.stationId } : {}),
      ...(input.query.status ? { status: input.query.status } : {}),
      limit: input.query.limit,
      activeOnly: input.query.status ? false : true,
    });

    return { items: tickets };
  }

  async getById(input: { id: string; req: RequestWithContext }) {
    const scope = requireScopeForKitchenRead(input.req);
    return await this.tickets.requireById({
      id: input.id,
      tenantId: scope.tenantId,
      outletId: scope.outletId,
    });
  }

  async transitionTicket(input: {
    id: string;
    to: 'IN_PROGRESS' | 'READY' | 'COMPLETED' | 'CANCELED';
    req: RequestWithContext;
  }) {
    const scope = requireScopeForKitchenRead(input.req);

    const bundle = await this.tickets.requireById({
      id: input.id,
      tenantId: scope.tenantId,
      outletId: scope.outletId,
    });
    const current = (bundle.ticket as { status?: string }).status;

    if (typeof current !== 'string' || !ticketTransitions[current]?.has(input.to)) {
      this.logger.warn('kitchen_ticket.invalid_transition', {
        tenantId: scope.tenantId,
        outletId: scope.outletId,
        ticketId: input.id,
        from: current,
        to: input.to,
      });
      throw new ConflictException('Invalid ticket state transition');
    }

    const updated = await this.tickets.updateStatus({
      id: input.id,
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      status: input.to,
    });

    this.logger.info('kitchen_ticket.status_changed', {
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      ticketId: input.id,
      from: current,
      to: input.to,
    });

    const items = await this.items.listByTicket({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      ticketId: input.id,
    });
    return { ticket: updated, items };
  }

  async transitionItem(input: {
    ticketId: string;
    itemId: string;
    to: 'COOKING' | 'READY' | 'SERVED';
    req: RequestWithContext;
  }) {
    const scope = requireScopeForKitchenRead(input.req);

    // Ensure ticket exists in-scope.
    await this.tickets.requireById({
      id: input.ticketId,
      tenantId: scope.tenantId,
      outletId: scope.outletId,
    });

    const found = await this.items.findById({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      ticketId: input.ticketId,
      id: input.itemId,
    });
    if (!found) throw new NotFoundException('Kitchen ticket item not found');

    const current = (found as { status?: string }).status;

    if (typeof current !== 'string' || !itemTransitions[current]?.has(input.to)) {
      this.logger.warn('kitchen_ticket_item.invalid_transition', {
        tenantId: scope.tenantId,
        outletId: scope.outletId,
        ticketId: input.ticketId,
        itemId: input.itemId,
        from: current,
        to: input.to,
      });
      throw new ConflictException('Invalid ticket item state transition');
    }

    const updated = await this.items.updateStatus({
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      ticketId: input.ticketId,
      id: input.itemId,
      status: input.to,
    });

    this.logger.info('kitchen_ticket_item.status_changed', {
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      ticketId: input.ticketId,
      itemId: input.itemId,
      from: current,
      to: input.to,
    });

    return updated;
  }
}
