/* services/tenant-service/src/tenancy/dto/outlets.dto.ts */

import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateOutletDto {
  @IsString()
  @MinLength(10)
  @MaxLength(64)
  brandId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  country!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(60)
  timezone!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(3)
  currency!: string;

  @IsIn(['VAT', 'GST'])
  taxRegime!: 'VAT' | 'GST';

  @IsOptional()
  @IsIn(['ACTIVE', 'DISABLED'])
  status?: 'ACTIVE' | 'DISABLED';
}

export class UpdateOutletSettingsDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  country?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(60)
  timezone?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(3)
  currency?: string;

  @IsOptional()
  @IsIn(['VAT', 'GST'])
  taxRegime?: 'VAT' | 'GST';
}
