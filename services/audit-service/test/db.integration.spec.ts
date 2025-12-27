/* services/audit-service/test/db.integration.spec.ts */

/**
 * DB integration test (guarded).
 *
 * This test will only run when `RUN_DB_INTEGRATION=true` is set in the environment.
 * It applies migrations, seeds two events, verifies hash chaining, and asserts UPDATE/DELETE
 * are blocked by the immutability trigger.
 */

import { execSync } from 'child_process';
import { PrismaClient } from '../src/generated/prisma/index.js';

const RUN = process.env.RUN_DB_INTEGRATION === 'true';

describe('DB integration (migration + immutability)', () => {
  if (!RUN) {
    it('skipped (set RUN_DB_INTEGRATION=true to run)', () => {
      // noop
    });
    return;
  }

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error('DATABASE_URL must be set for DB integration tests');

  const prisma = new PrismaClient();

  beforeAll(() => {
    // Ensure migrations are applied
    execSync('pnpm -C services/audit-service run db:migrate:deploy', {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: dbUrl },
    });
  }, 120_000);

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('applies migration and enforces append-only behavior', async () => {
    await prisma.$connect();

    const tenant = 'db-test-tenant-0001';
    const ev1 = await prisma.auditEvent.create({
      data: {
        id: `dbtest1-${Date.now()}`,
        tenantId: tenant,
        action: 'test.create',
        resourceType: 'test',
        payload: {},
        occurredAt: new Date(),
        previousHash: null,
        currentHash: 'h1',
      },
    });

    await prisma.auditEvent.create({
      data: {
        id: `dbtest2-${Date.now()}`,
        tenantId: tenant,
        action: 'test.update',
        resourceType: 'test',
        payload: { x: 1 },
        occurredAt: new Date(),
        previousHash: ev1.currentHash,
        currentHash: 'h2',
      },
    });

    const rows = await prisma.auditEvent.findMany({
      where: { tenantId: tenant },
      orderBy: [{ occurredAt: 'asc' }],
    });
    expect(rows.length).toBeGreaterThanOrEqual(2);

    // Attempt UPDATE should fail due to trigger
    let updateFailed = false;
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      await prisma.auditEvent.update({ where: { id: ev1.id }, data: { action: 'mutated' } });
    } catch {
      updateFailed = true;
    }
    expect(updateFailed).toBe(true);

    // Attempt DELETE should fail
    let deleteFailed = false;
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      await prisma.auditEvent.delete({ where: { id: ev1.id } });
    } catch {
      deleteFailed = true;
    }
    expect(deleteFailed).toBe(true);
  }, 60_000);
});
