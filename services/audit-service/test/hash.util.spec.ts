/* services/audit-service/test/hash.util.spec.ts */

import { computeAuditEventHash } from '../src/audit/utils/hash.util.js';

describe('audit hash util', () => {
  it('is deterministic across key order', () => {
    const occurredAt = new Date('2025-01-01T00:00:00.000Z');

    const hash1 = computeAuditEventHash({
      tenantId: 't1',
      actorUserId: 'u1',
      action: 'order.refund',
      resourceType: 'order',
      resourceId: 'o1',
      payload: { amount: 25, meta: { b: 2, a: 1 } },
      occurredAt,
      previousHash: null,
    });

    const hash2 = computeAuditEventHash({
      tenantId: 't1',
      actorUserId: 'u1',
      action: 'order.refund',
      resourceType: 'order',
      resourceId: 'o1',
      payload: { meta: { a: 1, b: 2 }, amount: 25 },
      occurredAt,
      previousHash: null,
    });

    expect(hash1).toEqual(hash2);
  });

  it('changes when previousHash changes', () => {
    const occurredAt = new Date('2025-01-01T00:00:00.000Z');

    const base = {
      tenantId: 't1',
      actorUserId: 'u1',
      action: 'order.refund',
      resourceType: 'order',
      resourceId: 'o1',
      payload: { amount: 25 },
      occurredAt,
    };

    const hash1 = computeAuditEventHash({ ...base, previousHash: null });
    const hash2 = computeAuditEventHash({ ...base, previousHash: 'abc' });

    expect(hash1).not.toEqual(hash2);
  });
});
