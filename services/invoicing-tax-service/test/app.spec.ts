/* services/invoicing-tax-service/test/app.spec.ts */

import request from 'supertest';
import { Test } from '@nestjs/testing';

import { AppModule } from '../src/app.module.js';

describe('invoicing-tax-service (e2e)', () => {
  it('GET /healthz -> 200', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer()).get('/healthz').expect(200);
    await app.close();
  });

  it('GET /readyz -> 200 (db optional)', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer()).get('/readyz').expect(200);
    await app.close();
  });
});
