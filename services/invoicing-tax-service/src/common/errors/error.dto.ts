/* services/invoicing-tax-service/src/common/errors/error.dto.ts */

import { ApiProperty } from '@nestjs/swagger';

const API_ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'INTERNAL_ERROR',
] as const;

export class ApiErrorDto {
  @ApiProperty({ enum: API_ERROR_CODES })
  code!: (typeof API_ERROR_CODES)[number];

  @ApiProperty()
  message!: string;

  @ApiProperty({ required: false })
  details?: unknown;
}

export class ApiErrorResponseDto {
  @ApiProperty({ required: false })
  correlationId?: string;

  @ApiProperty({ type: ApiErrorDto })
  error!: ApiErrorDto;
}
