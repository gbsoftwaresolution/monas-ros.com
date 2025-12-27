/* services/tenant-service/src/tenancy/dto/brands.dto.ts */

import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateBrandDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name!: string;
}
