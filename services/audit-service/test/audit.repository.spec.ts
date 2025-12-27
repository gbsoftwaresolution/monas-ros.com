/* services/audit-service/test/audit.repository.spec.ts */

import { AuditRepository } from '../src/audit/repositories/audit.repository.js';
import { computeAuditEventHash } from '../src/audit/utils/hash.util.js';

import type { DatabaseService } from '../src/database/database.service.js';

type StubAuditEventRow = {
  id: string;
  tenantId: string;
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  payload: unknown;
  occurredAt: Date;
  previousHash: string | null;
  currentHash: string;
};

type TxStub = {
  auditEvent: {
    findFirst: () => Promise<{ currentHash: string } | null>;
    create: (input: { data: Omit<StubAuditEventRow, 'id'> }) => Promise<StubAuditEventRow>;
  };
};

type DbStub = {
  $transaction: (fn: (txArg: TxStub) => Promise<StubAuditEventRow>) => Promise<StubAuditEventRow>;
};

function makeDbStub() {
  const state: { lastHash: string | null; created: StubAuditEventRow[] } = {
    lastHash: null,
    created: [],
  };

  const tx: TxStub = {
    auditEvent: {
      findFirst: async () => (state.lastHash ? { currentHash: state.lastHash } : null),
      create: async ({ data }) => {
        state.lastHash = data.currentHash;
        const row: StubAuditEventRow = { id: `e${state.created.length + 1}`, ...data };
        state.created.push(row);
        return row;
      },
    },
  };

  const db: DbStub = { $transaction: async (fn) => await fn(tx) };

  return { db, state };
}

describe('AuditRepository', () => {
  it('appends with correct previousHash/currentHash chain', async () => {
    const { db, state } = makeDbStub();
    const repo = new AuditRepository(db as unknown as DatabaseService);

    const occurredAt1 = new Date('2025-01-01T00:00:00.000Z');
    const occurredAt2 = new Date('2025-01-01T00:00:01.000Z');

    const e1 = await repo.append({
      tenantId: 't1',
      actorUserId: 'u1',
      action: 'a1',
      resourceType: 'order',
      resourceId: 'o1',
      payload: { n: 1 },
      occurredAt: occurredAt1,
    });

    expect(e1.previousHash).toBeNull();
    expect(e1.currentHash).toEqual(
      computeAuditEventHash({
        tenantId: 't1',
        actorUserId: 'u1',
        action: 'a1',
        resourceType: 'order',
        resourceId: 'o1',
        payload: { n: 1 },
        occurredAt: occurredAt1,
        previousHash: null,
      }),
    );

    const e2 = await repo.append({
      tenantId: 't1',
      actorUserId: 'u1',
      action: 'a2',
      resourceType: 'order',
      resourceId: 'o1',
      payload: { n: 2 },
      occurredAt: occurredAt2,
    });

    expect(e2.previousHash).toEqual(e1.currentHash);
    expect(e2.currentHash).toEqual(
      computeAuditEventHash({
        tenantId: 't1',
        actorUserId: 'u1',
        action: 'a2',
        resourceType: 'order',
        resourceId: 'o1',
        payload: { n: 2 },
        occurredAt: occurredAt2,
        previousHash: e1.currentHash,
      }),
    );

    expect(state.created).toHaveLength(2);
  });

  it('does not expose update/delete methods', () => {
    const { db } = makeDbStub();
    const repo = new AuditRepository(db as unknown as DatabaseService);

    const protoKeys = Object.getOwnPropertyNames(Object.getPrototypeOf(repo));
    expect(protoKeys).not.toContain('update');
    expect(protoKeys).not.toContain('delete');
    expect(protoKeys).not.toContain('remove');
  });
});
