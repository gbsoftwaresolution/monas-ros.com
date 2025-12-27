import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min, ValidateNested } from 'class-validator';

import { CatalogSelectionType } from '../../generated/prisma/index.js';

import { TranslationsDto } from './translations.dto.js';

export class CreateModifierGroupDto {
  @IsEnum(CatalogSelectionType)
  selectionType!: CatalogSelectionType;

  @IsInt()
  @Min(0)
  min!: number;

  @IsInt()
  @Min(0)
  max!: number;

  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n!: TranslationsDto;
}

export class UpdateModifierGroupDto {
  @IsOptional()
  @IsEnum(CatalogSelectionType)
  selectionType?: CatalogSelectionType;

  @IsOptional()
  @IsInt()
  @Min(0)
  min?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  max?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n?: TranslationsDto;
}
