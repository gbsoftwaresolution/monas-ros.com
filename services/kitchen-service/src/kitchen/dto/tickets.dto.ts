import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

const ORDER_STATUSES_ALLOWED = ['PLACED', 'PAID'] as const;

export class CreateTicketFromOrderItemDto {
  @IsString()
  itemId!: string;

  @IsString()
  itemNameSnapshot!: string;

  @IsInt()
  @Min(1)
  @Max(999)
  qty!: number;

  @IsOptional()
  @IsObject()
  modifiersSnapshot?: Record<string, unknown>;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10_000)
  sortOrder?: number;
}

export class CreateTicketFromOrderDto {
  /** Required for internal-token calls; must match actor scope when bearer JWT is used. */
  @IsString()
  tenantId!: string;

  /** Required for internal-token calls; must match actor scope when bearer JWT is used. */
  @IsString()
  outletId!: string;

  @IsString()
  orderId!: string;

  @IsOptional()
  @IsString()
  orderNumberSnapshot?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  stationId?: string;

  @IsString()
  @IsIn(ORDER_STATUSES_ALLOWED)
  orderStatus!: (typeof ORDER_STATUSES_ALLOWED)[number];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTicketFromOrderItemDto)
  items!: CreateTicketFromOrderItemDto[];
}

export class ListTicketsQueryDto {
  @IsOptional()
  @IsString()
  stationId?: string;

  @IsOptional()
  @IsIn(['NEW', 'IN_PROGRESS', 'READY', 'COMPLETED', 'CANCELED'])
  status?: 'NEW' | 'IN_PROGRESS' | 'READY' | 'COMPLETED' | 'CANCELED';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit: number = 50;
}
