import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

import type { OrderChannel } from '../../generated/prisma/index.js';

export class CreateOrderDto {
  @ApiProperty({ enum: ['POS', 'ONLINE', 'KIOSK'] })
  @IsIn(['POS', 'ONLINE', 'KIOSK'])
  channel!: OrderChannel;

  @ApiProperty({ example: 'SAR' })
  @IsString()
  @MaxLength(8)
  currency!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  customerName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
