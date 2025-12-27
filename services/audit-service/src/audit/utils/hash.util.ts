/* services/audit-service/src/audit/utils/hash.util.ts */

import { createHash } from 'crypto';

import type { Prisma } from '../../generated/prisma/index.js';

function normalizeJsonValue(value: unknown): unknown {
  if (value === null) return null;

  const t = typeof value;
  if (t === 'string' || t === 'boolean') return value;

  if (t === 'number') {
    if (!Number.isFinite(value)) throw new Error('Invalid JSON number');
    return value;
  }

  if (Array.isArray(value)) return value.map(normalizeJsonValue);

  if (t === 'object') {
    // Assume plain JSON object; sort keys recursively.
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    const out: Record<string, unknown> = {};
    for (const key of keys) out[key] = normalizeJsonValue(obj[key]);
    return out;
  }

  // JSON doesn't support undefined/functions/symbols/bigints.
  throw new Error('Invalid JSON value');
}

export function canonicalizeJson(value: unknown): string {
  return JSON.stringify(normalizeJsonValue(value));
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

export type HashableAuditEvent = {
  tenantId: string;
  actorUserId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  payload: Prisma.InputJsonValue;
  occurredAt: Date;
  previousHash?: string | null;
};

export function computeAuditEventHash(event: HashableAuditEvent): string {
  const canonical = canonicalizeJson({
    tenantId: event.tenantId,
    actorUserId: event.actorUserId ?? null,
    action: event.action,
    resourceType: event.resourceType,
    resourceId: event.resourceId ?? null,
    occurredAt: event.occurredAt.toISOString(),
    payload: event.payload,
    previousHash: event.previousHash ?? null,
  });

  return sha256Hex(canonical);
}

export function verifyAuditEventHash(event: HashableAuditEvent & { currentHash: string }): boolean {
  return computeAuditEventHash(event) === event.currentHash;
}
