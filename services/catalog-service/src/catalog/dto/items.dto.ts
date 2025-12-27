import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

import { CatalogItemType } from '../../generated/prisma/index.js';

import { TranslationsDto } from './translations.dto.js';

export class CreateItemDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  sku?: string;

  @IsEnum(CatalogItemType)
  type!: CatalogItemType;

  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n!: TranslationsDto;
}

export class UpdateItemDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  sku?: string;

  @IsOptional()
  @IsEnum(CatalogItemType)
  type?: CatalogItemType;

  @IsOptional()
  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n?: TranslationsDto;
}
