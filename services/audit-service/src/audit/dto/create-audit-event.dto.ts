/* services/audit-service/src/audit/dto/create-audit-event.dto.ts */

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString, IsUUID, Validate } from 'class-validator';

class JsonSizeConstraint {
  validate(value: unknown): boolean {
    if (typeof value !== 'object' || value === null) return false;

    const maxBytes = Number(process.env.AUDIT_PAYLOAD_MAX_BYTES ?? 32_768);
    if (!Number.isFinite(maxBytes) || maxBytes <= 0) return false;

    try {
      const bytes = Buffer.byteLength(JSON.stringify(value), 'utf8');
      return bytes <= maxBytes;
    } catch {
      return false;
    }
  }

  defaultMessage(): string {
    const maxBytes = Number(process.env.AUDIT_PAYLOAD_MAX_BYTES ?? 32_768);
    return `payload must be valid JSON object and <= ${maxBytes} bytes`;
  }
}

export class CreateAuditEventDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  tenantId!: string;

  @ApiProperty({ format: 'uuid', required: false, nullable: true })
  @IsOptional()
  @IsUUID()
  actorUserId?: string | null;

  @ApiProperty({ example: 'order.refund' })
  @IsString()
  @IsNotEmpty()
  action!: string;

  @ApiProperty({ example: 'order' })
  @IsString()
  @IsNotEmpty()
  resourceType!: string;

  @ApiProperty({ format: 'uuid', required: false, nullable: true })
  @IsOptional()
  @IsString()
  resourceId?: string | null;

  @ApiProperty({ type: Object })
  @IsObject()
  @Validate(JsonSizeConstraint)
  payload!: Record<string, unknown>;
}
