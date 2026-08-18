import {
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { MIRStatus } from '@prisma/client';

export class UpdateMirStatusDto {
  @IsEnum(MIRStatus)
  status!: MIRStatus;

  @IsOptional()
  @IsString()
  remarks?: string;
}
