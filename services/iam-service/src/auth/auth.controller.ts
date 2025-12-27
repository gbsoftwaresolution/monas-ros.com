/* services/iam-service/src/auth/auth.controller.ts */

import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from './public.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

type ReqWithIp = { ip?: string; headers?: Record<string, unknown> };

@ApiTags('auth')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login (email/password) and receive a JWT access token' })
  async login(@Body() dto: LoginDto, @Req() req: ReqWithIp) {
    const ip = typeof req.ip === 'string' ? req.ip : undefined;
    return await this.auth.login({
      email: dto.email,
      password: dto.password,
      ...(ip ? { ip } : {}),
    });
  }
}
