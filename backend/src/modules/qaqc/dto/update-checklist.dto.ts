import {
  IsArray,
  IsEnum,
  IsOptional,
} from 'class-validator';

import { ChecklistStatus } from '@prisma/client';

export class UpdateChecklistDto {
  @IsOptional()
  @IsEnum(ChecklistStatus)
  status?: ChecklistStatus;

  // Full replacement of the item list, including each item's
  // filled-in result/remarks.
  @IsOptional()
  @IsArray()
  items?: Array<Record<string, unknown>>;
}
