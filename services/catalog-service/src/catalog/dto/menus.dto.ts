import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

import { TranslationsDto } from './translations.dto.js';

export class MenuItemInputDto {
  @IsString()
  @IsUUID()
  itemId!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10_000)
  sortOrder?: number;
}

export class MenuSectionInputDto {
  @IsOptional()
  @IsString()
  @IsUUID()
  id?: string;

  @IsInt()
  @Min(0)
  @Max(10_000)
  sortOrder!: number;

  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n!: TranslationsDto;

  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => MenuItemInputDto)
  items!: MenuItemInputDto[];
}

export class CreateMenuDto {
  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n!: TranslationsDto;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => MenuSectionInputDto)
  sections?: MenuSectionInputDto[];
}

export class UpdateMenuDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n?: TranslationsDto;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => MenuSectionInputDto)
  sections?: MenuSectionInputDto[];
}
