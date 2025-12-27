import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

import { CatalogComboStatus } from '../../generated/prisma/index.js';

import { TranslationsDto } from './translations.dto.js';

export class ComboItemInputDto {
  @IsString()
  @IsUUID()
  itemId!: string;

  @IsInt()
  @Min(1)
  qty!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class CreateComboDto {
  @IsOptional()
  @IsEnum(CatalogComboStatus)
  status?: CatalogComboStatus;

  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n!: TranslationsDto;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ComboItemInputDto)
  items?: ComboItemInputDto[];
}

export class UpdateComboDto {
  @IsOptional()
  @IsEnum(CatalogComboStatus)
  status?: CatalogComboStatus;

  @IsOptional()
  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n?: TranslationsDto;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ComboItemInputDto)
  items?: ComboItemInputDto[];
}
