import {
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { WIRStatus } from '@prisma/client';

export class UpdateWirStatusDto {
  @IsEnum(WIRStatus)
  status!: WIRStatus;

  @IsOptional()
  @IsString()
  remarks?: string;
}
