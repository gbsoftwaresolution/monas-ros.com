import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

import { PricingChannel } from '../../generated/prisma/index.js';

export class CreatePriceBookDto {
  @ApiProperty({ enum: PricingChannel })
  @IsEnum(PricingChannel)
  channel!: PricingChannel;
}
