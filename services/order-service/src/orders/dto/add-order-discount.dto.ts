import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

import type { OrderDiscountType } from '../../generated/prisma/index.js';

export class AddOrderDiscountDto {
  @ApiProperty({ enum: ['PERCENT', 'AMOUNT'] })
  @IsIn(['PERCENT', 'AMOUNT'])
  type!: OrderDiscountType;

  @ApiProperty({
    description: 'Percent (e.g. 10) or amount (e.g. 5.00) depending on type',
    example: '10',
  })
  @IsString()
  @MaxLength(32)
  value!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}
