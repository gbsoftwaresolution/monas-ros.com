import request from 'supertest';
import { Test } from '@nestjs/testing';
import { SignJWT } from 'jose';
import { jest, describe, it, expect } from '@jest/globals';
import { ValidationPipe, type INestApplication } from '@nestjs/common';

import { AppModule } from '../src/app.module.js';
import { PriceBooksService } from '../src/pricing/services/price-books.service.js';
import { PriceBookItemsService } from '../src/pricing/services/price-book-items.service.js';

function applyGlobalTestPipes(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET ?? 'test-secret';
  return new TextEncoder().encode(secret);
}

async function makeToken(input: { userId: string; tenantId?: string; outletIds?: string[]; permissions?: string[] }) {
  return await new SignJWT({ tenantId: input.tenantId, outletIds: input.outletIds, permissions: input.permissions })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.userId)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secretKey());
}

describe('Pricing CRUD APIs (C2-03) (e2e)', () => {
  it('GET /price-books -> 401 without token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer()).get('/price-books').expect(401);
    await app.close();
  });

  it('GET /price-books -> 403 without pricing:view permission', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: [] });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PriceBooksService)
      .useValue({ list: jest.fn(async () => ({ data: [], page: 1, pageSize: 50, total: 0 })) })
      .compile();

    const app = moduleRef.createNestApplication();
  applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer()).get('/price-books').set('Authorization', `Bearer ${token}`).expect(403);
    await app.close();
  });

  it('GET /price-books -> 200 with pricing:view permission (pagination defaults)', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: ['pricing:view'] });

    const list = jest.fn(async () => ({ data: [{ id: 'pb1' }], page: 1, pageSize: 50, total: 1 }));

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PriceBooksService)
      .useValue({ list })
      .compile();

    const app = moduleRef.createNestApplication();
  applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .get('/price-books')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect(({ body }) => {
        if (!body?.data?.length) throw new Error('Expected data');
      });

    expect(list).toHaveBeenCalledWith({ tenantId: 't1', outletId: 'o1', page: 1, pageSize: 50 });

    await app.close();
  });

  it('POST /price-books -> 403 with pricing:view but not pricing:manage', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: ['pricing:view'] });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .post('/price-books')
      .set('Authorization', `Bearer ${token}`)
      .send({ channel: 'POS' })
      .expect(403);

    await app.close();
  });

  it('POST /price-book-items -> 403 with pricing:view but not pricing:manage', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: ['pricing:view'] });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .post('/price-book-items')
      .set('Authorization', `Bearer ${token}`)
      .send({ priceBookId: 'pb1', itemId: 'i1', price: '9.99', currency: 'USD' })
      .expect(403);

    await app.close();
  });

  it('GET /price-book-items -> 200 with pricing:view permission', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: ['pricing:view'] });

    const list = jest.fn(async () => ({ data: [{ id: 'pbi1' }], page: 1, pageSize: 50, total: 1 }));

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PriceBookItemsService)
      .useValue({ list })
      .compile();

    const app = moduleRef.createNestApplication();
  applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .get('/price-book-items?priceBookId=pb1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(list).toHaveBeenCalledWith({
      tenantId: 't1',
      outletId: 'o1',
      query: { priceBookId: 'pb1', page: 1, pageSize: 50 },
    });

    await app.close();
  });
});
