/* services/tenant-service/test/tenancy.e2e-spec.ts */

import { SignJWT } from 'jose';
import request from 'supertest';

import { Test } from '@nestjs/testing';

import { AppModule } from '../src/app.module.js';

import { BrandsService } from '../src/tenancy/services/brands.service.js';
import { OutletsService } from '../src/tenancy/services/outlets.service.js';
import { TenantsService } from '../src/tenancy/services/tenants.service.js';

function asUtf8(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

async function makeToken(input: {
  sub: string;
  tenantId?: string;
  outletIds?: string[];
  permissions?: string[];
}): Promise<string> {
  const secret = process.env.JWT_SECRET ?? 'test-secret';

  const jwt = new SignJWT({
    ...(input.tenantId ? { tenantId: input.tenantId } : {}),
    ...(input.outletIds ? { outletIds: input.outletIds } : {}),
    ...(input.permissions ? { permissions: input.permissions } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.sub)
    .setIssuedAt()
    .setExpirationTime('1h');

  return await jwt.sign(asUtf8(secret));
}

describe('tenant-service tenancy APIs (e2e-ish)', () => {
  it('denies requests without bearer token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer()).get('/tenants').expect(401);

    await app.close();
  });

  it('enforces permissions on /tenants', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(TenantsService)
      .useValue({
        list: async () => ({ items: [], page: 1, pageSize: 50, total: 0 }),
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: 'u1', permissions: [] });

    await request(app.getHttpServer())
      .get('/tenants')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    await app.close();
  });

  it('allows /brands for tenant-scoped token with tenant:manage', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(BrandsService)
      .useValue({
        create: async () => ({ id: 'b1', tenantId: 't1', name: 'Brand', createdAt: new Date(), updatedAt: new Date() }),
        list: async () => ({ items: [], page: 1, pageSize: 50, total: 0 }),
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: 'u1', tenantId: 't1', permissions: ['tenant:manage'] });

    await request(app.getHttpServer())
      .post('/brands')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'My Brand' })
      .expect(201);

    await app.close();
  });

  it('allows outlet settings update for outlet-scoped token with outlet:manage', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(OutletsService)
      .useValue({
        updateSettings: async () => ({
          id: 'o1',
          tenantId: 't1',
          brandId: 'b1',
          name: 'Outlet',
          country: 'SA',
          timezone: 'Asia/Riyadh',
          currency: 'SAR',
          taxRegime: 'VAT',
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: 'u1', outletIds: ['o1'], permissions: ['outlet:manage'] });

    await request(app.getHttpServer())
      .patch('/outlets/o1/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({ timezone: 'Asia/Riyadh' })
      .expect(200);

    await app.close();
  });
});
