import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { PunchItemStatus } from '@prisma/client';

export class UpdatePunchItemDto {
  @IsOptional()
  @IsEnum(PunchItemStatus)
  status?: PunchItemStatus;

  @IsOptional()
  @IsString()
  assignedToId?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
