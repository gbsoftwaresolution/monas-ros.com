import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min, MaxLength } from 'class-validator';

export class AddOrderLineModifierDto {
  @ApiProperty({ description: 'Catalog modifier id' })
  @IsString()
  @MaxLength(100)
  modifierId!: string;

  @ApiProperty({ description: 'Snapshot of modifier name at time of ordering' })
  @IsString()
  @MaxLength(200)
  modifierName!: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  qty!: number;
}
