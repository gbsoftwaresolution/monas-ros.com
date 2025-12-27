/* services/iam-service/test/auth.e2e-spec.ts */

import request from 'supertest';
import { Test } from '@nestjs/testing';

import { UserStatus } from '../src/generated/prisma/index.js';

import { AppModule } from '../src/app.module.js';
import { IamAuthorizationService } from '../src/iam/services/iam-authorization.service.js';
import { UsersService } from '../src/iam/services/users.service.js';
import { UserRepository } from '../src/iam/repositories/user.repository.js';
import { hashPassword } from '../src/auth/password.js';

describe('Auth (e2e)', () => {
  it('POST /auth/login -> 401 on invalid credentials (generic)', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(UserRepository)
      .useValue({ findAuthByEmail: async () => null })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'nobody@example.com', password: 'Password123!' })
      .expect(401);

    await app.close();
  });

  it('POST /auth/login -> returns JWT; JWT accepted by AuthGuard', async () => {
    const passwordHash = await hashPassword('Password123!');

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(UserRepository)
      .useValue({
        findAuthByEmail: async (email: string) => ({
          id: 'u1',
          email,
          status: UserStatus.ACTIVE,
          passwordHash,
          roles: [{ scopeId: 't1', role: { scopeType: 'TENANT' as const, permissions: [] } }],
        }),
        touchLastLoginAt: async () => undefined,
      })
      .overrideProvider(IamAuthorizationService)
      .useValue({ hasPermissions: async () => true })
      .overrideProvider(UsersService)
      .useValue({ list: async () => ({ data: [], page: 1, pageSize: 50, total: 0 }) })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user@example.com', password: 'Password123!' })
      .expect(201);

    const token = login.body?.accessToken as string | undefined;
    if (!token) throw new Error('Expected accessToken');

    await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await app.close();
  });
});
