/* services/iam-service/test/iam-crud.e2e-spec.ts */

import request from 'supertest';
import { Test } from '@nestjs/testing';
import { SignJWT } from 'jose';

import { AppModule } from '../src/app.module.js';
import { IamAuthorizationService } from '../src/iam/services/iam-authorization.service.js';
import { UsersService } from '../src/iam/services/users.service.js';
import { RolesService } from '../src/iam/services/roles.service.js';

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET ?? 'test-secret';
  return new TextEncoder().encode(secret);
}

async function makeToken(input: { userId: string; tenantId?: string; outletIds?: string[] }) {
  return await new SignJWT({ tenantId: input.tenantId, outletIds: input.outletIds })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(input.userId)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secretKey());
}

describe('IAM CRUD APIs (e2e)', () => {
  it('GET /users -> 401 without token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer()).get('/users').expect(401);
    await app.close();
  });

  it('GET /users -> 403 when RBAC denies', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1' });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(IamAuthorizationService)
      .useValue({ hasPermissions: async () => false })
      .overrideProvider(UsersService)
      .useValue({ list: async () => ({ data: [], page: 1, pageSize: 50, total: 0 }) })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
    await app.close();
  });

  it('GET /permissions -> 200 when RBAC allows', async () => {
    const token = await makeToken({ userId: 'u1', tenantId: 't1' });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(IamAuthorizationService)
      .useValue({ hasPermissions: async () => true })
      .overrideProvider(RolesService)
      .useValue({
        listPermissions: async () => [{ id: 'p1', key: 'user:manage', description: null }],
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .get('/permissions')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect(({ body }) => {
        if (!Array.isArray(body) || body[0]?.key !== 'user:manage')
          throw new Error('Unexpected permissions body');
      });

    await app.close();
  });
});
