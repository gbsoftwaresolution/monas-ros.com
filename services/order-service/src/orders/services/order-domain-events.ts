import { Injectable } from '@nestjs/common';
import { EventEmitter } from 'node:events';

export type OrderDomainEvent =
  | {
      type: 'order.placed';
      orderId: string;
      tenantId: string;
      outletId: string;
      at: string;
    }
  | {
      type: 'order.paid';
      orderId: string;
      tenantId: string;
      outletId: string;
      paymentIntentId: string;
      at: string;
    }
  | {
      type: 'order.canceled';
      orderId: string;
      tenantId: string;
      outletId: string;
      reason?: string;
      at: string;
    };

@Injectable()
export class OrderDomainEvents {
  private readonly emitter = new EventEmitter();

  emit(event: OrderDomainEvent): void {
    this.emitter.emit(event.type, event);
    this.emitter.emit('*', event);
  }

  on<TType extends OrderDomainEvent['type']>(
    type: TType,
    handler: (event: Extract<OrderDomainEvent, { type: TType }>) => void,
  ): void {
    this.emitter.on(type, handler as never);
  }

  onAny(handler: (event: OrderDomainEvent) => void): void {
    this.emitter.on('*', handler as never);
  }
}
