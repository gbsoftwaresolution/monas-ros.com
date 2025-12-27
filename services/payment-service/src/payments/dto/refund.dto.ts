import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreateRefundDto {
  @ApiProperty({ example: 'payment_charge_id' })
  @IsString()
  paymentChargeId!: string;

  @ApiPropertyOptional({
    description: 'If omitted, refunds the remaining refundable amount on the charge.',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  amount?: number;
}

export class RefundDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  paymentChargeId!: string;

  @ApiProperty({ example: 12.34 })
  amount!: string;

  @ApiProperty({ example: 'SAR' })
  currency!: string;

  @ApiProperty({ example: 'PENDING' })
  status!: string;

  @ApiProperty()
  createdAt!: Date;
}

export class RefundListResponseDto {
  @ApiProperty({ type: [RefundDto] })
  items!: RefundDto[];
}

export class RefundResponseDto {
  @ApiProperty({ type: RefundDto })
  refund!: RefundDto;
}
