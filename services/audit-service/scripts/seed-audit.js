import crypto from 'crypto';
import { PrismaClient } from '../src/generated/prisma/index.js';

function canonicalize(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(canonicalize);
  const out = {};
  for (const k of Object.keys(obj).sort()) out[k] = canonicalize(obj[k]);
  return out;
}

function sha256Hex(s) {
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

function computeAuditEventHash(e) {
  const canonicalPayload = canonicalize(e.payload);
  const blob = JSON.stringify({
    tenantId: e.tenantId,
    actorUserId: e.actorUserId ?? null,
    action: e.action,
    resourceType: e.resourceType,
    resourceId: e.resourceId ?? null,
    occurredAt: e.occurredAt.toISOString(),
    payload: canonicalPayload,
    previousHash: e.previousHash ?? null,
  });
  return sha256Hex(blob);
}

async function main() {
  const db = new PrismaClient();
  await db.$connect();

  try {
    const now = new Date();
    const ev1 = {
      id: `seed1-${Date.now()}`,
      tenantId: '11111111-1111-1111-1111-111111111111',
      actorUserId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      action: 'order.create',
      resourceType: 'order',
      resourceId: null,
      payload: { foo: 'bar' },
      occurredAt: now,
      previousHash: null,
    };
    ev1.currentHash = computeAuditEventHash(ev1);

    const created1 = await db.auditEvent.create({
      data: {
        id: ev1.id,
        tenantId: ev1.tenantId,
        actorUserId: ev1.actorUserId,
        action: ev1.action,
        resourceType: ev1.resourceType,
        resourceId: ev1.resourceId,
        payload: ev1.payload,
        occurredAt: ev1.occurredAt,
        previousHash: ev1.previousHash,
        currentHash: ev1.currentHash,
      },
    });

    console.log('created1', created1.id, created1.currentHash);

    const ev2 = {
      id: `seed2-${Date.now()}`,
      tenantId: ev1.tenantId,
      actorUserId: ev1.actorUserId,
      action: 'order.update',
      resourceType: 'order',
      resourceId: 'o1',
      payload: { baz: 42 },
      occurredAt: new Date(now.getTime() + 1000),
      previousHash: ev1.currentHash,
    };
    ev2.currentHash = computeAuditEventHash(ev2);

    const created2 = await db.auditEvent.create({
      data: {
        id: ev2.id,
        tenantId: ev2.tenantId,
        actorUserId: ev2.actorUserId,
        action: ev2.action,
        resourceType: ev2.resourceType,
        resourceId: ev2.resourceId,
        payload: ev2.payload,
        occurredAt: ev2.occurredAt,
        previousHash: ev2.previousHash,
        currentHash: ev2.currentHash,
      },
    });

    console.log('created2', created2.id, created2.currentHash);

    const rows = await db.auditEvent.findMany({
      where: { tenantId: ev1.tenantId },
      orderBy: [{ occurredAt: 'asc' }],
    });
    console.log(
      'rows:',
      rows.map((r) => ({
        id: r.id,
        previousHash: r.previousHash,
        currentHash: r.currentHash,
        occurredAt: r.occurredAt,
      })),
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
