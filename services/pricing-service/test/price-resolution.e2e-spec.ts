import request from 'supertest';
import { Test } from '@nestjs/testing';
import { SignJWT } from 'jose';
import { jest, describe, it, expect } from '@jest/globals';
import { ValidationPipe, type INestApplication } from '@nestjs/common';

import { AppModule } from '../src/app.module.js';
import { PriceResolutionService } from '../src/pricing/services/price-resolution.service.js';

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

describe('Price Resolution API (C2-04) (e2e)', () => {
  it('POST /prices/resolve -> 401 without token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer()).post('/prices/resolve').send({ outletId: 'o1', channel: 'POS', itemId: 'i1' }).expect(401);
    await app.close();
  });

  it('POST /prices/resolve -> 403 without pricing:view permission', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: [] });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .post('/prices/resolve')
      .set('Authorization', `Bearer ${token}`)
      .send({ outletId: 'o1', channel: 'POS', itemId: 'i1' })
      .expect(403);

    await app.close();
  });

  it('POST /prices/resolve -> 403 when outletId does not match token scope', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: ['pricing:view'] });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .post('/prices/resolve')
      .set('Authorization', `Bearer ${token}`)
      .send({ outletId: 'o2', channel: 'POS', itemId: 'i1' })
      .expect(403);

    await app.close();
  });

  it('POST /prices/resolve -> 200 with pricing:view permission', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: ['pricing:view'] });

    const resolveOne = jest.fn(async () => ({ priceBookId: 'pb1', outletId: 'o1', channel: 'POS', itemId: 'i1', price: '9.99', currency: 'USD' }));

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PriceResolutionService)
      .useValue({ resolveOne, resolveBatch: jest.fn() })
      .compile();

    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .post('/prices/resolve')
      .set('Authorization', `Bearer ${token}`)
      .send({ outletId: 'o1', channel: 'POS', itemId: 'i1' })
      .expect(201);

    expect(resolveOne).toHaveBeenCalledWith({ tenantId: 't1', outletId: 'o1', channel: 'POS', itemId: 'i1' });

    await app.close();
  });

  it('POST /prices/resolve/batch -> 200 with pricing:view permission', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1', outletIds: ['o1'], permissions: ['pricing:view'] });

    const resolveBatch = jest.fn(async () => ({ priceBookId: 'pb1', outletId: 'o1', channel: 'POS', data: [], missing: [] }));

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PriceResolutionService)
      .useValue({ resolveOne: jest.fn(), resolveBatch })
      .compile();

    const app = moduleRef.createNestApplication();
    applyGlobalTestPipes(app);
    await app.init();

    await request(app.getHttpServer())
      .post('/prices/resolve/batch')
      .set('Authorization', `Bearer ${token}`)
      .send({ outletId: 'o1', channel: 'POS', itemIds: ['i1', 'i2'] })
      .expect(201);

    expect(resolveBatch).toHaveBeenCalledWith({ tenantId: 't1', outletId: 'o1', channel: 'POS', itemIds: ['i1', 'i2'] });

    await app.close();
  });
});
