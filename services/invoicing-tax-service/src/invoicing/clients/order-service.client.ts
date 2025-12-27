import {
  BadRequestException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';

import type { RequestWithContext } from '../../common/request-context.js';
import { getEnvConfig } from '../../config/env.js';

export type OrderBundle = {
  order: {
    id: string;
    status: string;
    currency: string;
    subtotal: unknown;
    taxTotal: unknown;
    grandTotal: unknown;
    paidAt?: string | null;
  };
  lines: Array<{
    id: string;
    itemNameSnapshot: string;
    qty: unknown;
    unitPriceSnapshot: unknown;
  }>;
  discounts: unknown[];
};

function requireBearerAuth(req: RequestWithContext): string {
  const authHeader = req.headers?.authorization;
  if (typeof authHeader !== 'string' || !authHeader.toLowerCase().startsWith('bearer ')) {
    throw new BadRequestException('Missing bearer token');
  }
  const token = authHeader.slice('bearer '.length).trim();
  if (!token) throw new BadRequestException('Missing bearer token');
  return token;
}

export class OrderServiceClient {
  async getOrderBundle(req: RequestWithContext, input: { orderId: string }): Promise<OrderBundle> {
    const env = getEnvConfig();
    if (!env.orderServiceUrl) {
      throw new ServiceUnavailableException('ORDER_SERVICE_URL is not configured');
    }

    const token = requireBearerAuth(req);

    const url = `${env.orderServiceUrl.replace(/\/$/, '')}/orders/${encodeURIComponent(input.orderId)}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        authorization: `Bearer ${token}`,
        accept: 'application/json',
      },
    });

    if (res.status === 404) throw new NotFoundException('Order not found');
    if (!res.ok) {
      throw new ServiceUnavailableException(`order-service error (${res.status})`);
    }

    const json = (await res.json()) as unknown;
    return json as OrderBundle;
  }
}
