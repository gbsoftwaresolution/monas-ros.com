/* services/audit-service/test/audit.e2e-spec.ts */

import { SignJWT } from 'jose';
import request from 'supertest';

import { Test } from '@nestjs/testing';

import { AppModule } from '../src/app.module.js';
import { AuditRepository } from '../src/audit/repositories/audit.repository.js';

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

const TENANT_1 = '11111111-1111-1111-1111-111111111111';
const TENANT_2 = '22222222-2222-2222-2222-222222222222';
const USER_1 = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const EVENT_1 = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

describe('audit-service audit APIs (e2e-ish)', () => {
  it('denies ingestion without bearer token or internal token', async () => {
    process.env.AUDIT_INTERNAL_TOKEN = 'internal-test-token';

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue({
        append: async () => {
          throw new Error('should not be called');
        },
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer()).post('/audit-events').send({}).expect(401);

    await app.close();
  });

  it('allows ingestion with internal token', async () => {
    process.env.AUDIT_INTERNAL_TOKEN = 'internal-test-token';

    const repo = {
      append: async (input: {
        tenantId: string;
        actorUserId?: string | null;
        action: string;
        resourceType: string;
        resourceId?: string | null;
        payload: unknown;
      }) => ({
        id: EVENT_1,
        tenantId: input.tenantId,
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId ?? null,
        payload: input.payload,
        occurredAt: new Date('2025-12-27T00:00:00.000Z'),
        previousHash: null,
        currentHash: 'h1',
      }),
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue(repo)
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .post('/audit-events')
      .set('x-internal-token', 'internal-test-token')
      .send({
        tenantId: TENANT_1,
        action: 'order.create',
        resourceType: 'order',
        resourceId: 'o1',
        payload: { a: 1 },
      })
      .expect(201)
      .expect((res) => {
        if (res.body?.id !== EVENT_1) throw new Error('expected event id');
        if (res.body?.tenantId !== TENANT_1) throw new Error('expected tenantId');
      });

    await app.close();
  });

  it('allows ingestion with bearer token that has audit:write', async () => {
    const repo = {
      append: async (input: {
        tenantId: string;
        action: string;
        resourceType: string;
        payload: unknown;
      }) => ({
        id: EVENT_1,
        tenantId: input.tenantId,
        actorUserId: USER_1,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: null,
        payload: input.payload,
        occurredAt: new Date('2025-12-27T00:00:00.000Z'),
        previousHash: null,
        currentHash: 'h1',
      }),
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue(repo)
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({
      sub: USER_1,
      tenantId: TENANT_1,
      permissions: ['audit:write'],
    });

    await request(app.getHttpServer())
      .post('/audit-events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tenantId: TENANT_1,
        action: 'order.create',
        resourceType: 'order',
        payload: { a: 1 },
      })
      .expect(201);

    await app.close();
  });

  it('denies query requests without bearer token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    await request(app.getHttpServer()).get('/audit-events').expect(401);

    await app.close();
  });

  it('enforces audit:view on query APIs', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue({
        list: async () => [],
        count: async () => 0,
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: USER_1, permissions: [] });

    await request(app.getHttpServer())
      .get('/audit-events')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    await app.close();
  });

  it('requires tenantId for admin token (no tenant scope)', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue({
        list: async () => [],
        count: async () => 0,
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: USER_1, permissions: ['audit:view'] });

    await request(app.getHttpServer())
      .get('/audit-events')
      .set('Authorization', `Bearer ${token}`)
      .expect(400);

    await app.close();
  });

  it('lists audit events for tenant-scoped token without requiring tenantId param', async () => {
    const repo = {
      list: async (input: { tenantId: string }) => [
        {
          id: EVENT_1,
          tenantId: input.tenantId,
          actorUserId: USER_1,
          action: 'order.create',
          resourceType: 'order',
          resourceId: null,
          payload: { a: 1 },
          occurredAt: new Date('2025-12-27T00:00:00.000Z'),
          previousHash: null,
          currentHash: 'h1',
        },
      ],
      count: async () => 1,
      findByIdScoped: async () => null,
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue(repo)
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: USER_1, tenantId: TENANT_1, permissions: ['audit:view'] });

    await request(app.getHttpServer())
      .get('/audit-events')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        if (!Array.isArray(res.body?.items)) throw new Error('expected items');
        if (res.body?.total !== 1) throw new Error('expected total=1');
        if (res.body?.items?.[0]?.tenantId !== TENANT_1) throw new Error('expected tenantId');
      });

    await app.close();
  });

  it('rejects tenant override for tenant-scoped token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue({ list: async () => [], count: async () => 0 })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: USER_1, tenantId: TENANT_1, permissions: ['audit:view'] });

    await request(app.getHttpServer())
      .get(`/audit-events?tenantId=${TENANT_2}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    await app.close();
  });

  it('GET /audit-events/:id returns 404 when not found (tenant-scoped)', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue({
        findByIdScoped: async () => null,
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: USER_1, tenantId: TENANT_1, permissions: ['audit:view'] });

    await request(app.getHttpServer())
      .get(`/audit-events/${EVENT_1}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);

    await app.close();
  });

  it('GET /audit-events/:id requires tenantId for admin token', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AuditRepository)
      .useValue({
        findByIdScoped: async () => null,
      })
      .compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const token = await makeToken({ sub: USER_1, permissions: ['audit:view'] });

    await request(app.getHttpServer())
      .get(`/audit-events/${EVENT_1}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(400);

    await app.close();
  });
});
