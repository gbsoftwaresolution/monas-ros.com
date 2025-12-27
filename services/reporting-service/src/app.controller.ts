/* services/reporting-service/src/app.controller.ts */

import { Controller, Get } from '@nestjs/common';

import { Public } from './auth/public.decorator.js';

@Public()
@Controller()
export class AppController {
  @Get('/')
  root(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
