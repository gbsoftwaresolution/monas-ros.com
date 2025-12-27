import { Module } from '@nestjs/common';

import { PermissionGuard } from './guards/permission.guard.js';
import { PriceBooksController } from './controllers/price-books.controller.js';
import { PriceBookItemsController } from './controllers/price-book-items.controller.js';
import { PriceResolutionController } from './controllers/price-resolution.controller.js';

import { PriceBooksRepository } from './repositories/price-books.repository.js';
import { PriceBookItemsRepository } from './repositories/price-book-items.repository.js';

import { PriceBooksService } from './services/price-books.service.js';
import { PriceBookItemsService } from './services/price-book-items.service.js';
import { PriceResolutionService } from './services/price-resolution.service.js';

@Module({
  controllers: [PriceBooksController, PriceBookItemsController, PriceResolutionController],
  providers: [
    PermissionGuard,
    PriceBooksRepository,
    PriceBookItemsRepository,
    PriceBooksService,
    PriceBookItemsService,
    PriceResolutionService,
  ],
})
export class PricingModule {}
