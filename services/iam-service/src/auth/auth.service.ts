/* services/iam-service/src/auth/auth.service.ts */

import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserStatus } from '../generated/prisma/index.js';

import { createLogger } from '@monas-ros/observability';

import { UserRepository } from '../iam/repositories/user.repository.js';

import { LoginRateLimiter } from './login-rate-limiter.service.js';
import { signJwt } from './jwt.service.js';
import { verifyPassword } from './password.js';

@Injectable()
export class AuthService {
  private readonly logger = createLogger({ service: process.env.SERVICE_NAME ?? 'iam-service' });

  constructor(
    private readonly users: UserRepository,
    private readonly rateLimiter: LoginRateLimiter,
  ) {}

  async login(input: { email: string; password: string; ip?: string }) {
    const key = `${input.ip ?? 'unknown'}:${input.email.toLowerCase()}`;
    const rate = this.rateLimiter.consume(key);
    if (!rate.allowed) {
      this.logger.warn('auth.login.rate_limited', { email: input.email });
      throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
    }

    const invalid = (): never => {
      this.logger.warn('auth.login.failed', { email: input.email });
      throw new UnauthorizedException('Invalid credentials');
    };

    const user = (await this.users.findAuthByEmail(input.email.toLowerCase())) ?? invalid();
    if (user.status !== UserStatus.ACTIVE) invalid();

    const passwordHash = user.passwordHash;
    if (typeof passwordHash !== 'string' || passwordHash.length < 20) invalid();

    const ok = await verifyPassword(input.password, passwordHash as string);
    if (!ok) invalid();

    const tenantId = user.roles.find((r) => r.role.scopeType === 'TENANT')?.scopeId;
    const outletIds = [
      ...new Set(user.roles.filter((r) => r.role.scopeType === 'OUTLET').map((r) => r.scopeId)),
    ];
    const permissions = [
      ...new Set(
        user.roles
          .flatMap((r) => r.role.permissions.map((rp) => rp.permission.key))
          .filter((k) => typeof k === 'string'),
      ),
    ];

    const accessToken = await signJwt({
      sub: user.id,
      ...(tenantId ? { tenantId } : {}),
      ...(outletIds.length ? { outletIds } : {}),
      ...(permissions.length ? { permissions } : {}),
    });

    await this.users.touchLastLoginAt(user.id, new Date());
    this.logger.info('auth.login.succeeded', { userId: user.id });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresInSeconds: Number(process.env.JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS ?? 3600),
    };
  }
}
