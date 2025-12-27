import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEnum, IsString } from 'class-validator';

import { PricingChannel } from '../../generated/prisma/index.js';

export class ResolvePriceDto {
  @ApiProperty()
  @IsString()
  outletId!: string;

  @ApiProperty({ enum: PricingChannel })
  @IsEnum(PricingChannel)
  channel!: PricingChannel;

  @ApiProperty()
  @IsString()
  itemId!: string;
}

export class ResolvePriceBatchDto {
  @ApiProperty()
  @IsString()
  outletId!: string;

  @ApiProperty({ enum: PricingChannel })
  @IsEnum(PricingChannel)
  channel!: PricingChannel;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(200)
  itemIds!: string[];
}
