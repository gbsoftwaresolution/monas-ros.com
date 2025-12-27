import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class PayOrderDto {
  @ApiProperty({ description: 'External payment intent/reference id', example: 'pi_123' })
  @IsString()
  @MaxLength(200)
  paymentIntentId!: string;
}
