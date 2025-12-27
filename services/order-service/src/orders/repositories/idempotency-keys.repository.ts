/* services/order-service/src/orders/repositories/idempotency-keys.repository.ts */

import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import { type IdempotencyKey } from '../../generated/prisma/index.js';

@Injectable()
export class IdempotencyKeysRepository {
  constructor(private readonly db: DatabaseService) {}

  async findByKey(input: {
    tenantId: string;
    outletId: string;
    key: string;
    route: string;
  }): Promise<IdempotencyKey | null> {
    return this.db.idempotencyKey.findUnique({
      where: { tenantId_outletId_key_route: input },
    });
  }

  async create(input: {
    tenantId: string;
    outletId: string;
    key: string;
    route: string;
    requestHash: string;
    responseBody: unknown;
    expiresAt: Date;
  }): Promise<IdempotencyKey> {
    return this.db.idempotencyKey.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        key: input.key,
        route: input.route,
        requestHash: input.requestHash,
        responseBody: input.responseBody as never,
        expiresAt: input.expiresAt,
      },
    });
  }
}
