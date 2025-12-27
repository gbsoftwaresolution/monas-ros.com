import { Module } from '@nestjs/common';

import { RefundController } from './controllers/refund.controller.js';
import { PaymentChargesRepository } from './repositories/payment-charges.repository.js';
import { PaymentIntentsRepository } from './repositories/payment-intents.repository.js';
import { PaymentRefundsRepository } from './repositories/payment-refunds.repository.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { RefundService } from './services/refund.service.js';

@Module({
  controllers: [RefundController],
  providers: [
    PaymentIntentsRepository,
    PaymentChargesRepository,
    PaymentRefundsRepository,
    RefundService,
    PermissionGuard,
  ],
  exports: [PaymentIntentsRepository, PaymentChargesRepository, PaymentRefundsRepository],
})
export class PaymentsModule {}
