/* services/iam-service/src/auth/login-rate-limiter.service.ts */

import { Injectable } from '@nestjs/common';

type Bucket = { count: number; resetAtMs: number };

@Injectable()
export class LoginRateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  private windowMs(): number {
    const raw = process.env.LOGIN_RATE_LIMIT_WINDOW_SECONDS;
    const seconds = raw ? Number(raw) : 60;
    return Math.max(10, Number.isFinite(seconds) ? seconds : 60) * 1000;
  }

  private maxAttempts(): number {
    const raw = process.env.LOGIN_RATE_LIMIT_MAX_ATTEMPTS;
    const n = raw ? Number(raw) : 10;
    return Math.max(1, Number.isFinite(n) ? n : 10);
  }

  consume(
    key: string,
    nowMs: number = Date.now(),
  ): { allowed: boolean; remaining: number; resetAtMs: number } {
    const windowMs = this.windowMs();
    const max = this.maxAttempts();

    const existing = this.buckets.get(key);
    if (!existing || existing.resetAtMs <= nowMs) {
      const next: Bucket = { count: 1, resetAtMs: nowMs + windowMs };
      this.buckets.set(key, next);
      return { allowed: true, remaining: max - 1, resetAtMs: next.resetAtMs };
    }

    existing.count += 1;
    const remaining = Math.max(0, max - existing.count);
    const allowed = existing.count <= max;
    return { allowed, remaining, resetAtMs: existing.resetAtMs };
  }
}
