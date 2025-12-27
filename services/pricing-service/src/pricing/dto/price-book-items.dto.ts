import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Matches } from 'class-validator';

import { PaginationQueryDto } from './pagination.dto.js';

export class CreatePriceBookItemDto {
  @ApiProperty()
  @IsString()
  priceBookId!: string;

  @ApiProperty()
  @IsString()
  itemId!: string;

  // Accept as string to avoid float issues.
  @ApiProperty({ example: '9.99' })
  @IsString()
  @Matches(/^\d+(?:\.\d{1,2})?$/)
  price!: string;

  @ApiProperty({ example: 'USD' })
  @IsString()
  currency!: string;
}

export class UpdatePriceBookItemDto {
  @ApiProperty({ required: false, example: '10.50' })
  @IsOptional()
  @IsString()
  @Matches(/^\d+(?:\.\d{1,2})?$/)
  price?: string;

  @ApiProperty({ required: false, example: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;
}

export class ListPriceBookItemsQueryDto extends PaginationQueryDto {
  @ApiProperty()
  @IsString()
  priceBookId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  itemId?: string;
}
