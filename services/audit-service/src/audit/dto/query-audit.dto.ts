/* services/audit-service/src/audit/dto/query-audit.dto.ts */

import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';

function toInt(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  return Math.trunc(n);
}

function toDate(value: unknown): Date | undefined {
  if (value === undefined || value === null) return undefined;
  const d = new Date(String(value));
  return Number.isNaN(d.valueOf()) ? undefined : d;
}

export class QueryAuditEventsDto {
  @ApiPropertyOptional({
    description: 'Tenant id (required for admin tokens without tenant scope)',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  tenantId?: string;

  @ApiPropertyOptional({ description: 'ISO date/time start (inclusive)' })
  @IsOptional()
  @Transform(({ value }) => toDate(value))
  occurredFrom?: Date;

  @ApiPropertyOptional({ description: 'ISO date/time end (inclusive)' })
  @IsOptional()
  @Transform(({ value }) => toDate(value))
  occurredTo?: Date;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  actorUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceId?: string;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Transform(({ value }) => toInt(value))
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 200 })
  @IsOptional()
  @Transform(({ value }) => toInt(value))
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize: number = 50;
}
