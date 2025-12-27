/* services/tenant-service/src/tenancy/dto/pagination.dto.ts */

import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

function toInt(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (typeof value !== 'string') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export class PaginationQueryDto {
  @IsOptional()
  @Transform(({ value }) => toInt(value) ?? 1)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => toInt(value) ?? 50)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 50;
}
