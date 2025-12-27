/* services/_template/test/app.spec.ts */

import request from 'supertest';
import { createApp } from '../src/create-app.js';

describe('service template (e2e)', () => {
  it('GET /healthz -> 200', async () => {
    const app = await createApp();

    await request(app.getHttpServer()).get('/healthz').expect(200);
    await app.close();
  });

  it('GET /readyz -> 200 (db optional)', async () => {
    const app = await createApp();

    await request(app.getHttpServer()).get('/readyz').expect(200);
    await app.close();
  });

  it('GET /docs -> 200/30x (Swagger UI)', async () => {
    const app = await createApp();

    await request(app.getHttpServer())
      .get('/docs')
      .expect((res) => {
        expect([200, 301, 302]).toContain(res.status);
      });

    await app.close();
  });
});
