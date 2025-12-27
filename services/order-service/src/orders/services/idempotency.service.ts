import { ConflictException, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';

import type { RequestWithContext } from '../../common/request-context.js';

import { IdempotencyKeysRepository } from '../repositories/idempotency-keys.repository.js';
import type { ActorScope } from './auth-scope.util.js';

function stableStringify(value: unknown): string {
  if (value === null) return 'null';
  if (typeof value !== 'object') return JSON.stringify(value);

  if (Array.isArray(value)) {
    return `[${value.map((v) => stableStringify(v)).join(',')}]`;
  }

  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  const entries = keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`);
  return `{${entries.join(',')}}`;
}

function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function getRouteKey(req: RequestWithContext): string {
  const method = (req.method ?? '').toUpperCase();
  const routePath = req.route?.path;
  const url = typeof req.url === 'string' ? req.url : '';
  const path = typeof routePath === 'string' && routePath ? routePath : url;
  return `${method} ${path}`.trim();
}

@Injectable()
export class IdempotencyService {
  constructor(private readonly repo: IdempotencyKeysRepository) {}

  async run<T>(input: {
    req: RequestWithContext;
    scope: ActorScope;
    body: unknown;
    handler: () => Promise<T>;
  }): Promise<T> {
    const keyHeader = input.req.headers?.['idempotency-key'];
    const key = typeof keyHeader === 'string' ? keyHeader.trim() : '';
    if (!key) return await input.handler();

    const route = getRouteKey(input.req);
    const requestHash = sha256Hex(stableStringify(input.body));

    const existing = await this.repo.findByKey({
      tenantId: input.scope.tenantId,
      outletId: input.scope.outletId,
      key,
      route,
    });

    if (existing) {
      if (existing.requestHash !== requestHash) {
        throw new ConflictException('Idempotency-Key reuse with different request body');
      }
      return existing.responseBody as T;
    }

    const response = await input.handler();

    await this.repo.create({
      tenantId: input.scope.tenantId,
      outletId: input.scope.outletId,
      key,
      route,
      requestHash,
      responseBody: response,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    return response;
  }
}
