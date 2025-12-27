import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min, MaxLength } from 'class-validator';

export class AddOrderLineDto {
  @ApiProperty()
  @IsString()
  @MaxLength(100)
  itemId!: string;

  @ApiProperty({ description: 'Snapshot of the item name at time of ordering' })
  @IsString()
  @MaxLength(200)
  itemName!: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  qty!: number;
}
