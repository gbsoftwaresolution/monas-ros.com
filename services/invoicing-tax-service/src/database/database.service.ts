/* services/invoicing-tax-service/src/database/database.service.ts */

import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/index.js';

@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly enabled = Boolean(process.env.DATABASE_URL);

  async onModuleInit(): Promise<void> {
    if (!this.enabled) return;
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.enabled) return;
    await this.$disconnect();
  }

  async ping(): Promise<boolean> {
    if (!this.enabled) return true;
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
