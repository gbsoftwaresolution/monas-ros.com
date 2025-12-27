import { IsString, MinLength, MaxLength } from 'class-validator';

export class IssueInvoiceDto {
  @IsString()
  @MinLength(10)
  @MaxLength(64)
  orderId!: string;
}
