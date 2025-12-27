import { Module } from '@nestjs/common';

import { PermissionGuard } from './guards/permission.guard.js';
import { ItemsController } from './controllers/items.controller.js';
import { ModifierGroupsController } from './controllers/modifier-groups.controller.js';
import { ModifiersController } from './controllers/modifiers.controller.js';
import { CombosController } from './controllers/combos.controller.js';
import { MenusController } from './controllers/menus.controller.js';

import { ItemsService } from './services/items.service.js';
import { ModifierGroupsService } from './services/modifier-groups.service.js';
import { ModifiersService } from './services/modifiers.service.js';
import { CombosService } from './services/combos.service.js';
import { MenusService } from './services/menus.service.js';
import { ItemsRepository } from './repositories/items.repository.js';
import { TranslationsRepository } from './repositories/translations.repository.js';
import { ModifierGroupsRepository } from './repositories/modifier-groups.repository.js';
import { ModifiersRepository } from './repositories/modifiers.repository.js';
import { CombosRepository } from './repositories/combos.repository.js';
import { MenusRepository } from './repositories/menus.repository.js';

@Module({
  controllers: [
    ItemsController,
    ModifierGroupsController,
    ModifiersController,
    CombosController,
    MenusController,
  ],
  providers: [
    PermissionGuard,
    ItemsRepository,
    TranslationsRepository,
    ModifierGroupsRepository,
    ModifiersRepository,
    CombosRepository,
    MenusRepository,
    ItemsService,
    ModifierGroupsService,
    ModifiersService,
    CombosService,
    MenusService,
  ],
})
export class CatalogModule {}
