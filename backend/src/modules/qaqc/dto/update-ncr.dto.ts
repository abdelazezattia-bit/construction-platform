import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { NcrStatus } from '@prisma/client';

export class UpdateNcrDto {
  @IsOptional()
  @IsEnum(NcrStatus)
  status?: NcrStatus;

  @IsOptional()
  @IsString()
  correctiveAction?: string;

  @IsOptional()
  @IsString()
  assignedToId?: string;

  @IsOptional()
  @IsDateString()
  targetCloseDate?: string;
}
