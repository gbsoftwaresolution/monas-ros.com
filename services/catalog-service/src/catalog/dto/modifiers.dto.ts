import { Type } from 'class-transformer';
import { IsString, IsUUID, ValidateNested } from 'class-validator';

import { TranslationsDto } from './translations.dto.js';

export class CreateModifierDto {
  @IsString()
  @IsUUID()
  modifierGroupId!: string;

  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n!: TranslationsDto;
}

export class UpdateModifierDto {
  @ValidateNested()
  @Type(() => TranslationsDto)
  i18n!: TranslationsDto;
}
