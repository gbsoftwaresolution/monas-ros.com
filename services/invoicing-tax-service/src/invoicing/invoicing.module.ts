import { Module } from '@nestjs/common';

import { InvoiceController } from './controllers/invoice.controller.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { InvoiceService } from './services/invoice.service.js';
import { OrderServiceClient } from './clients/order-service.client.js';
import { AuditServiceClient } from './clients/audit-service.client.js';

import { InvoicesRepository } from './repositories/invoices.repository.js';
import { InvoiceNumberSeriesRepository } from './repositories/invoice-number-series.repository.js';

@Module({
  controllers: [InvoiceController],
  providers: [
    PermissionGuard,
    InvoiceService,
    OrderServiceClient,
    AuditServiceClient,
    InvoicesRepository,
    InvoiceNumberSeriesRepository,
  ],
})
export class InvoicingModule {}
