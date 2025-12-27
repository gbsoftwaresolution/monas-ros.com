import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

@Injectable()
export class KitchenStationsRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(input: {
    tenantId: string;
    outletId: string;
    name: string;
  }): Promise<{ id: string; name: string } & Record<string, unknown>> {
    return await this.db.kitchenStation.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        name: input.name,
        status: 'ACTIVE',
      },
    });
  }

  async list(input: {
    tenantId: string;
    outletId: string;
  }): Promise<Array<Record<string, unknown>>> {
    return await this.db.kitchenStation.findMany({
      where: { tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { createdAt: 'asc' },
    });
  }
}
