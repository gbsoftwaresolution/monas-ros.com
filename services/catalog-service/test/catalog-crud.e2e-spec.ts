import request from 'supertest';
import { Test } from '@nestjs/testing';
import { SignJWT } from 'jose';

import { AppModule } from '../src/app.module.js';
import { ItemsService } from '../src/catalog/services/items.service.js';

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET ?? 'test-secret';
  return new TextEncoder().encode(secret);
}

async function makeToken(input: {
  userId: string;
  tenantId?: string;
  outletIds?: string[];
  permissions?: string[];
}) {
  return await new SignJWT({
    tenantId: input.tenantId,
    outletIds: input.outletIds,
    permissions: input.permissions,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.userId)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secretKey());
}

describe('Catalog CRUD APIs (C1-03) (e2e)', () => {
  it('GET /items -> 401 without token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer()).get('/items').expect(401);
    await app.close();
  });

  it('GET /items -> 403 without catalog:view permission', async () => {
    const token = await makeToken({
      userId: 'u1',
      tenantId: 't1',
      outletIds: ['o1'],
      permissions: [],
    });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ItemsService)
      .useValue({ list: async () => ({ data: [], page: 1, pageSize: 50, total: 0 }) })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .get('/items')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
    await app.close();
  });

  it('GET /items -> 200 with catalog:view permission', async () => {
    const token = await makeToken({
      userId: 'u1',
      tenantId: 't1',
      outletIds: ['o1'],
      permissions: ['catalog:view'],
    });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ItemsService)
      .useValue({ list: async () => ({ data: [{ id: 'i1' }], page: 1, pageSize: 50, total: 1 }) })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .get('/items')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect(({ body }) => {
        if (!body?.data?.length) throw new Error('Expected data');
      });

    await app.close();
  });

  it('POST /items -> 403 with catalog:view but not catalog:manage', async () => {
    const token = await makeToken({
      userId: 'u1',
      tenantId: 't1',
      outletIds: ['o1'],
      permissions: ['catalog:view'],
    });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .post('/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        sku: 'sku1',
        type: 'FOOD',
        i18n: { translations: [{ locale: 'EN', name: 'Burger' }] },
      })
      .expect(403);

    await app.close();
  });
});
